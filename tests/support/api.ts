import type { APIRequestContext, APIResponse } from "@playwright/test";
import type { ApiErrorBody } from "../../types/api-error";

/** Query string accepted by GET /api/tasks. Values are not pre-validated. */
export interface TaskQuery {
  status?: string;
  priority?: string;
  search?: string;
}

/** JSON shape of a Task after Next.js serializes Date fields to ISO strings. */
export interface TaskJson {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: "low" | "medium" | "high";
  createdAt: string;
  updatedAt: string;
  dueDate?: string;
  category?: string;
}

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const PRIORITIES = new Set(["low", "medium", "high"]);

function isIsoDate(value: unknown): value is string {
  return typeof value === "string" && !Number.isNaN(Date.parse(value));
}

/** Runtime check matching the Task interface after JSON serialization. */
export function isTaskJson(value: unknown): value is TaskJson {
  if (!value || typeof value !== "object") return false;
  const task = value as Record<string, unknown>;
  const descriptionOk =
    task.description === undefined || typeof task.description === "string";
  const dueDateOk = task.dueDate === undefined || isIsoDate(task.dueDate);
  const categoryOk =
    task.category === undefined || typeof task.category === "string";

  return (
    typeof task.id === "string" &&
    UUID.test(task.id) &&
    typeof task.title === "string" &&
    task.title.trim().length > 0 &&
    task.title.length <= 100 &&
    descriptionOk &&
    (task.description === undefined || task.description.length <= 500) &&
    typeof task.completed === "boolean" &&
    typeof task.priority === "string" &&
    PRIORITIES.has(task.priority) &&
    isIsoDate(task.createdAt) &&
    isIsoDate(task.updatedAt) &&
    dueDateOk &&
    categoryOk
  );
}

/** Runtime check matching {@link ApiErrorBody}. */
export function isApiErrorBody(value: unknown): value is ApiErrorBody {
  if (!value || typeof value !== "object" || !("error" in value)) return false;
  const error = (value as { error: unknown }).error;
  if (!error || typeof error !== "object") return false;
  const body = error as Record<string, unknown>;
  const detailsOk =
    body.details === undefined ||
    (Array.isArray(body.details) &&
      body.details.every(
        (detail) =>
          !!detail &&
          typeof detail === "object" &&
          typeof (detail as { field?: unknown }).field === "string" &&
          typeof (detail as { message?: unknown }).message === "string",
      ));

  return (
    (body.code === "VALIDATION_ERROR" || body.code === "INTERNAL_ERROR") &&
    typeof body.message === "string" &&
    body.message.length > 0 &&
    detailsOk
  );
}

/**
 * REST helpers for `/api/tasks`. Route handlers stay on the Next.js server;
 * these tests talk to them over HTTP, which is how App Router routes run.
 */
export class TasksApi {
  constructor(private readonly request: APIRequestContext) {}

  list(query: TaskQuery = {}): Promise<APIResponse> {
    const params = new URLSearchParams();
    if (query.status) params.set("status", query.status);
    if (query.priority) params.set("priority", query.priority);
    if (query.search) params.set("search", query.search);
    const search = params.toString();
    return this.request.get(search ? `/api/tasks?${search}` : "/api/tasks");
  }

  create(body: unknown): Promise<APIResponse> {
    return this.request.post("/api/tasks", { data: body });
  }

  /**
   * Sends the body as plain text. `Content-Type: application/json` makes
   * Playwright encode a string as a JSON string, which is valid JSON.
   */
  createRaw(body: string): Promise<APIResponse> {
    return this.request.post("/api/tasks", {
      headers: { "Content-Type": "text/plain" },
      data: body,
    });
  }

  async json<T>(response: APIResponse): Promise<T> {
    return (await response.json()) as T;
  }

  error(response: APIResponse): Promise<ApiErrorBody> {
    return this.json<ApiErrorBody>(response);
  }
}
