import type { TaskJson } from "../support/api";
import { expect, test } from "../support/test";

test("returns the task list", async ({ tasksApi }) => {
  const response = await tasksApi.list();

  expect(response.status()).toBe(200);
  const tasks = await tasksApi.json<TaskJson[]>(response);
  expect(Array.isArray(tasks)).toBe(true);
  expect(tasks.length).toBeGreaterThan(0);
  expect(tasks[0]).toEqual(
    expect.objectContaining({
      id: expect.any(String),
      title: expect.any(String),
      completed: expect.any(Boolean),
      priority: expect.stringMatching(/^(low|medium|high)$/),
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    }),
  );
});

test("rejects an unknown status filter", async ({ tasksApi }) => {
  const response = await tasksApi.list({ status: "active" });

  expect(response.status()).toBe(400);
  const body = await tasksApi.error(response);
  expect(body.error.code).toBe("VALIDATION_ERROR");
  expect(body.error.details).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        field: "status",
        message: 'Status must be "completed" or "pending".',
      }),
    ]),
  );
});

test("creates a task and returns it from search", async ({ tasksApi }) => {
  const title = `Playwright task ${crypto.randomUUID()}`;
  const created = await tasksApi.create({
    title: `  ${title}  `,
    description: "  Created from the API suite.  ",
    priority: "high",
  });

  expect(created.status()).toBe(201);
  const task = await tasksApi.json<TaskJson>(created);
  expect(task).toEqual(
    expect.objectContaining({
      title,
      description: "Created from the API suite.",
      completed: false,
      priority: "high",
    }),
  );
  expect(task.createdAt).toBe(task.updatedAt);

  const listed = await tasksApi.list({ search: title, priority: "high" });
  expect(listed.status()).toBe(200);
  const tasks = await tasksApi.json<TaskJson[]>(listed);
  expect(tasks).toEqual([expect.objectContaining({ id: task.id, title })]);
});

test("rejects an empty title", async ({ tasksApi }) => {
  const response = await tasksApi.create({ title: "   ", priority: "low" });

  expect(response.status()).toBe(400);
  const body = await tasksApi.error(response);
  expect(body.error.code).toBe("VALIDATION_ERROR");
  expect(body.error.details).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        field: "title",
        message: "Title is required.",
      }),
    ]),
  );
});
