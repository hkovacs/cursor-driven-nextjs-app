import type { APIRequestContext, APIResponse } from "@playwright/test";
import type { ApiErrorBody } from "../../types/api-error";

/** Query string accepted by GET /api/tasks. Values are not pre-validated. */
export interface TaskQuery {
  status?: string;
  priority?: string;
  search?: string;
}

/** Fields the example tests read from a task JSON body. */
export interface TaskJson {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: "low" | "medium" | "high";
  createdAt: string;
  updatedAt: string;
  dueDate?: string;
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

  async json<T>(response: APIResponse): Promise<T> {
    return (await response.json()) as T;
  }

  error(response: APIResponse): Promise<ApiErrorBody> {
    return this.json<ApiErrorBody>(response);
  }
}
