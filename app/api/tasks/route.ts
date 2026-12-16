import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { parseDateInput } from "@/lib/task-dates";
import { tasks } from "@/lib/tasks";
import { TaskPriority, type Task } from "@/types/task";

type TaskStatusFilter = "completed" | "pending";

interface ApiErrorDetail {
  field: string;
  message: string;
}

interface ApiErrorResponse {
  error: {
    code: "VALIDATION_ERROR" | "INTERNAL_ERROR";
    message: string;
    details?: ApiErrorDetail[];
  };
}

const taskPriorities = new Set<string>(Object.values(TaskPriority));

/** Body accepted by POST /api/tasks. */
export interface CreateTaskRequest {
  title: string;
  description?: string;
  priority: TaskPriority;
  /** Calendar date in `yyyy-mm-dd` form. */
  dueDate?: string;
}

/**
 * Validates a new task. Title is required and 1–100 characters.
 * Description is optional and at most 500 characters.
 * Priority must be "low", "medium", or "high".
 */
export const createTaskSchema = z.object({
  title: z
    .string("Title is required.")
    .trim()
    .min(1, "Title is required.")
    .max(100, "Title must be 100 characters or fewer."),
  description: z
    .string("Description must be a string.")
    .trim()
    .max(500, "Description must be 500 characters or fewer.")
    .optional(),
  priority: z.enum(
    TaskPriority,
    'Priority must be "low", "medium", or "high".',
  ),
  dueDate: z
    .string("Due date must be a date.")
    .trim()
    .refine((value) => parseDateInput(value) !== undefined, {
      message: "Enter a valid due date.",
    })
    .optional(),
});

export type CreateTaskData = z.infer<typeof createTaskSchema>;

function errorResponse(
  status: number,
  code: ApiErrorResponse["error"]["code"],
  message: string,
  details?: ApiErrorDetail[],
) {
  const body: ApiErrorResponse = { error: { code, message, details } };
  return NextResponse.json(body, { status });
}

function readFilters(searchParams: URLSearchParams): {
  status: TaskStatusFilter | null;
  priority: TaskPriority | null;
  search: string | null;
  details: ApiErrorDetail[];
} {
  const details: ApiErrorDetail[] = [];
  const statusValue = searchParams.get("status");
  const priorityValue = searchParams.get("priority");
  const searchValue = searchParams.get("search");

  let status: TaskStatusFilter | null = null;
  if (statusValue) {
    if (statusValue === "completed" || statusValue === "pending") {
      status = statusValue;
    } else {
      details.push({
        field: "status",
        message: 'Status must be "completed" or "pending".',
      });
    }
  }

  let priority: TaskPriority | null = null;
  if (priorityValue) {
    if (taskPriorities.has(priorityValue)) {
      priority = priorityValue as TaskPriority;
    } else {
      details.push({
        field: "priority",
        message: 'Priority must be "low", "medium", or "high".',
      });
    }
  }

  const search = searchValue?.trim() ? searchValue.trim().toLowerCase() : null;

  return { status, priority, search, details };
}

function matchesFilters(
  task: Task,
  status: TaskStatusFilter | null,
  priority: TaskPriority | null,
  search: string | null,
): boolean {
  if (status === "completed" && !task.completed) return false;
  if (status === "pending" && task.completed) return false;
  if (priority && task.priority !== priority) return false;
  if (search) {
    const haystack = `${task.title} ${task.description ?? ""}`.toLowerCase();
    if (!haystack.includes(search)) return false;
  }
  return true;
}

/**
 * GET /api/tasks
 *
 * Returns the in-memory task list. Each task matches the Task interface.
 * `createdAt` and `updatedAt` are serialized as ISO 8601 strings.
 *
 * Query parameters, all optional:
 * - `status`: `completed` or `pending` (`pending` means not completed)
 * - `priority`: `low`, `medium`, or `high`
 * - `search`: case-insensitive match against title and description
 *
 * Filters combine with AND. An empty list is a successful response.
 *
 * @returns 200 with a Task array, or 400 when a query parameter is invalid.
 */
export async function GET(
  request: NextRequest,
): Promise<NextResponse<Task[] | ApiErrorResponse>> {
  try {
    const filters = readFilters(request.nextUrl.searchParams);
    if (filters.details.length > 0) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "Request validation failed.",
        filters.details,
      );
    }

    const result = tasks.filter((task) =>
      matchesFilters(task, filters.status, filters.priority, filters.search),
    );

    return NextResponse.json(result);
  } catch {
    return errorResponse(500, "INTERNAL_ERROR", "Could not retrieve tasks.");
  }
}

/**
 * POST /api/tasks
 *
 * Creates a task in the in-memory list. The server assigns `id`,
 * `createdAt`, and `updatedAt`. `completed` starts as false.
 * Dates are serialized as ISO 8601 strings.
 *
 * @returns 201 with the created task, or 400 when the body is invalid.
 */
export async function POST(
  request: NextRequest,
): Promise<NextResponse<Task | ApiErrorResponse>> {
  try {
    let payload: unknown;
    try {
      payload = await request.json();
    } catch {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "Request body must be JSON.",
        [{ field: "body", message: "Request body must be JSON." }],
      );
    }

    const parsed = createTaskSchema.safeParse(payload);
    if (!parsed.success) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        "Request validation failed.",
        parsed.error.issues.map((issue) => ({
          field: issue.path.length > 0 ? String(issue.path[0]) : "body",
          message: issue.message,
        })),
      );
    }

    const now = new Date();
    const description = parsed.data.description;
    const dueDate = parsed.data.dueDate
      ? parseDateInput(parsed.data.dueDate)
      : undefined;
    const task: Task = {
      id: crypto.randomUUID(),
      title: parsed.data.title,
      ...(description ? { description } : {}),
      ...(dueDate ? { dueDate } : {}),
      completed: false,
      priority: parsed.data.priority,
      createdAt: now,
      updatedAt: now,
    };
    tasks.push(task);

    return NextResponse.json(task, { status: 201 });
  } catch {
    return errorResponse(500, "INTERNAL_ERROR", "Could not create the task.");
  }
}
