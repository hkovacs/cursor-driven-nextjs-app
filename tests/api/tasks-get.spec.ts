import { isTaskJson, type TaskJson } from "../support/api";
import { expect, test } from "../support/test";

/**
 * The API list lives in server memory and has no delete route, so these
 * tests do not wipe it. Assertions use filter invariants and seeded titles
 * instead of an exact list length.
 */
test.describe("GET /api/tasks", () => {
  test("returns every stored task with the Task JSON shape", async ({
    tasksApi,
  }) => {
    const response = await tasksApi.list();

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/json");

    const tasks = await tasksApi.json<unknown>(response);
    expect(Array.isArray(tasks)).toBe(true);
    const list = tasks as unknown[];
    expect(list.length).toBeGreaterThan(0);
    for (const task of list) {
      expect(isTaskJson(task)).toBe(true);
    }

    expect(list).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: "11111111-1111-4111-8111-111111111111",
          title: "Draft the launch notes",
          completed: false,
          priority: "high",
          category: "work",
          createdAt: "2026-12-01T09:00:00.000Z",
          updatedAt: "2026-12-01T09:00:00.000Z",
        }),
      ]),
    );
  });

  test("returns 200 and an empty array when nothing matches the search", async ({
    tasksApi,
  }) => {
    const response = await tasksApi.list({
      search: `missing-task-${crypto.randomUUID()}`,
    });

    expect(response.status()).toBe(200);
    const tasks = await tasksApi.json<TaskJson[]>(response);
    expect(tasks).toEqual([]);
  });

  test("filters by pending status and high priority together", async ({
    tasksApi,
  }) => {
    const response = await tasksApi.list({
      status: "pending",
      priority: "high",
    });

    expect(response.status()).toBe(200);
    const tasks = await tasksApi.json<unknown[]>(response);
    expect(tasks.length).toBeGreaterThan(0);
    for (const task of tasks) {
      expect(isTaskJson(task)).toBe(true);
      if (!isTaskJson(task)) continue;
      expect(task.completed).toBe(false);
      expect(task.priority).toBe("high");
    }
    expect(tasks).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ title: "Draft the launch notes" }),
        expect.objectContaining({ title: "Confirm desktop grid spacing" }),
      ]),
    );
    expect(tasks).not.toEqual(
      expect.arrayContaining([
        expect.objectContaining({ title: "Archive last week's notes" }),
      ]),
    );
  });

  test("returns only completed tasks for status=completed", async ({
    tasksApi,
  }) => {
    const response = await tasksApi.list({ status: "completed" });

    expect(response.status()).toBe(200);
    const tasks = await tasksApi.json<TaskJson[]>(response);
    expect(tasks.length).toBeGreaterThan(0);
    expect(tasks.every((task) => task.completed)).toBe(true);
    expect(tasks).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ title: "Archive last week's notes" }),
      ]),
    );
  });

  test("matches search text in the description without case sensitivity", async ({
    tasksApi,
  }) => {
    const response = await tasksApi.list({ search: "TABLET LAYOUT" });

    expect(response.status()).toBe(200);
    const tasks = await tasksApi.json<TaskJson[]>(response);
    expect(tasks).toEqual([
      expect.objectContaining({
        title: "Review the medium-priority queue",
        priority: "medium",
      }),
    ]);
  });

  test("ignores a blank search and still returns tasks", async ({
    tasksApi,
  }) => {
    const response = await tasksApi.list({ search: "   " });

    expect(response.status()).toBe(200);
    const tasks = await tasksApi.json<TaskJson[]>(response);
    expect(tasks.length).toBeGreaterThan(0);
  });

  test("returns 400 when status and priority are both invalid", async ({
    tasksApi,
  }) => {
    const response = await tasksApi.list({
      status: "active",
      priority: "urgent",
    });

    expect(response.status()).toBe(400);
    const body = await tasksApi.error(response);
    expect(body.error).toEqual({
      code: "VALIDATION_ERROR",
      message: "Request validation failed.",
      details: [
        {
          field: "status",
          message: 'Status must be "completed" or "pending".',
        },
        {
          field: "priority",
          message: 'Priority must be "low", "medium", or "high".',
        },
      ],
    });
  });
});
