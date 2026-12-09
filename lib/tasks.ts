import { TaskPriority, type Task } from "@/types/task";

/**
 * In-memory task list for the API. Lives for the lifetime of the server
 * process and is shared by the task route handlers.
 */
export const tasks: Task[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    title: "Draft the launch notes",
    description: "Cover priority colors, completion, and the empty state.",
    completed: false,
    priority: TaskPriority.High,
    createdAt: new Date("2026-12-01T09:00:00.000Z"),
    updatedAt: new Date("2026-12-01T09:00:00.000Z"),
    category: "work",
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    title: "Review the medium-priority queue",
    description: "Check the two-column tablet layout.",
    completed: false,
    priority: TaskPriority.Medium,
    createdAt: new Date("2026-12-03T09:00:00.000Z"),
    updatedAt: new Date("2026-12-03T09:00:00.000Z"),
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    title: "Archive last week's notes",
    completed: true,
    priority: TaskPriority.Low,
    createdAt: new Date("2026-11-20T09:00:00.000Z"),
    updatedAt: new Date("2026-12-08T09:00:00.000Z"),
  },
  {
    id: "44444444-4444-4444-8444-444444444444",
    title: "Confirm desktop grid spacing",
    description: "Three columns should fit side by side on a wide screen.",
    completed: false,
    priority: TaskPriority.High,
    createdAt: new Date("2026-12-05T09:00:00.000Z"),
    updatedAt: new Date("2026-12-05T09:00:00.000Z"),
  },
  {
    id: "55555555-5555-4555-8555-555555555555",
    title: "Sketch the filter controls",
    description: "Status and priority filters come next.",
    completed: false,
    priority: TaskPriority.Medium,
    createdAt: new Date("2026-12-06T09:00:00.000Z"),
    updatedAt: new Date("2026-12-06T09:00:00.000Z"),
    category: "planning",
  },
  {
    id: "66666666-6666-4666-8666-666666666666",
    title: "Write the empty-state copy",
    completed: false,
    priority: TaskPriority.Low,
    createdAt: new Date("2026-12-07T09:00:00.000Z"),
    updatedAt: new Date("2026-12-07T09:00:00.000Z"),
  },
];
