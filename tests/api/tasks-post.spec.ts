import { isApiErrorBody, isTaskJson, type TaskJson } from "../support/api";
import { expect, test } from "../support/test";

test.describe("POST /api/tasks", () => {
  test("creates a task, trims text, and returns the new record from search", async ({
    tasksApi,
  }) => {
    const title = `Playwright task ${crypto.randomUUID()}`;
    const response = await tasksApi.create({
      title: `  ${title}  `,
      description: "  Created from the API suite.  ",
      priority: "high",
      dueDate: "2026-12-20",
    });

    expect(response.status()).toBe(201);
    expect(response.headers()["content-type"]).toContain("application/json");

    const task = await tasksApi.json<unknown>(response);
    expect(isTaskJson(task)).toBe(true);
    if (!isTaskJson(task)) return;

    expect(task).toEqual(
      expect.objectContaining({
        title,
        description: "Created from the API suite.",
        completed: false,
        priority: "high",
      }),
    );
    expect(task.createdAt).toBe(task.updatedAt);
    expect(task.dueDate).toEqual(expect.any(String));
    expect(Number.isNaN(Date.parse(task.dueDate ?? ""))).toBe(false);

    const listed = await tasksApi.list({ search: title, priority: "high" });
    expect(listed.status()).toBe(200);
    const tasks = await tasksApi.json<TaskJson[]>(listed);
    expect(tasks).toEqual([expect.objectContaining({ id: task.id, title })]);
  });

  test("omits a blank description instead of storing an empty string", async ({
    tasksApi,
  }) => {
    const title = `No description ${crypto.randomUUID()}`;
    const response = await tasksApi.create({
      title,
      description: "   ",
      priority: "low",
    });

    expect(response.status()).toBe(201);
    const task = await tasksApi.json<TaskJson>(response);
    expect(task.description).toBeUndefined();
    expect(task.completed).toBe(false);
  });

  test("keeps both tasks when the same title is created twice", async ({
    tasksApi,
  }) => {
    const title = `Duplicate title ${crypto.randomUUID()}`;
    const first = await tasksApi.create({ title, priority: "medium" });
    const second = await tasksApi.create({ title, priority: "medium" });

    expect(first.status()).toBe(201);
    expect(second.status()).toBe(201);

    const created = await first.json();
    const repeated = await second.json();
    expect(isTaskJson(created)).toBe(true);
    expect(isTaskJson(repeated)).toBe(true);
    if (!isTaskJson(created) || !isTaskJson(repeated)) return;
    expect(repeated.id).not.toBe(created.id);

    const listed = await tasksApi.list({ search: title });
    expect(listed.status()).toBe(200);
    const tasks = await tasksApi.json<TaskJson[]>(listed);
    expect(tasks).toHaveLength(2);
    expect(tasks.map((task) => task.id).sort()).toEqual(
      [created.id, repeated.id].sort(),
    );
  });

  test("returns 400 when the title is only whitespace", async ({
    tasksApi,
  }) => {
    const response = await tasksApi.create({ title: "   ", priority: "low" });

    expect(response.status()).toBe(400);
    const body = await tasksApi.error(response);
    expect(isApiErrorBody(body)).toBe(true);
    expect(body.error.code).toBe("VALIDATION_ERROR");
    expect(body.error.message).toBe("Request validation failed.");
    expect(body.error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          field: "title",
          message: "Title is required.",
        }),
      ]),
    );
  });

  test("returns 400 when several fields are invalid at once", async ({
    tasksApi,
  }) => {
    const response = await tasksApi.create({
      title: "x".repeat(101),
      description: "y".repeat(501),
      priority: "urgent",
      dueDate: "2026-13-40",
    });

    expect(response.status()).toBe(400);
    const body = await tasksApi.error(response);
    expect(isApiErrorBody(body)).toBe(true);
    const fields = new Map(
      body.error.details?.map((detail) => [detail.field, detail.message]),
    );
    expect(fields.get("title")).toBe("Title must be 100 characters or fewer.");
    expect(fields.get("description")).toBe(
      "Description must be 500 characters or fewer.",
    );
    expect(fields.get("priority")).toBe(
      'Priority must be "low", "medium", or "high".',
    );
    expect(fields.get("dueDate")).toBe("Enter a valid due date.");
  });

  test("returns 400 when the priority is missing", async ({ tasksApi }) => {
    const response = await tasksApi.create({
      title: `Missing priority ${crypto.randomUUID()}`,
    });

    expect(response.status()).toBe(400);
    const body = await tasksApi.error(response);
    expect(body.error.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ field: "priority" })]),
    );
  });

  test("returns 400 when the body is not JSON", async ({ tasksApi }) => {
    const response = await tasksApi.createRaw("{");

    expect(response.status()).toBe(400);
    const body = await tasksApi.error(response);
    expect(isApiErrorBody(body)).toBe(true);
    expect(body.error).toEqual({
      code: "VALIDATION_ERROR",
      message: "Request body must be JSON.",
      details: [{ field: "body", message: "Request body must be JSON." }],
    });
  });
});

test.describe("unsupported methods", () => {
  test("returns 405 for DELETE /api/tasks", async ({ request }) => {
    const response = await request.delete("/api/tasks");
    expect(response.status()).toBe(405);
  });
});
