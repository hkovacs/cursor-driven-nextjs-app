"use client";

import { useState, type FormEvent } from "react";

type FilterState = {
  status: string;
  priority: string;
  search: string;
};

type CreateFormState = {
  title: string;
  description: string;
  priority: string;
};

type ApiFieldError = {
  field: string;
  message: string;
};

const emptyCreateForm: CreateFormState = {
  title: "",
  description: "",
  priority: "medium",
};

function readApiError(payload: unknown): {
  message: string;
  details: ApiFieldError[];
} {
  if (
    !payload ||
    typeof payload !== "object" ||
    !("error" in payload) ||
    !payload.error ||
    typeof payload.error !== "object"
  ) {
    return { message: "Request failed.", details: [] };
  }

  const error = payload.error;
  const message =
    "message" in error && typeof error.message === "string"
      ? error.message
      : "Request failed.";
  const details =
    "details" in error && Array.isArray(error.details)
      ? error.details.flatMap((detail) => {
          if (
            !detail ||
            typeof detail !== "object" ||
            !("field" in detail) ||
            !("message" in detail) ||
            typeof detail.field !== "string" ||
            typeof detail.message !== "string"
          ) {
            return [];
          }
          return [{ field: detail.field, message: detail.message }];
        })
      : [];

  return { message, details };
}

const emptyFilters: FilterState = {
  status: "",
  priority: "",
  search: "",
};

export default function ApiTestPage() {
  const [filters, setFilters] = useState<FilterState>(emptyFilters);
  const [loading, setLoading] = useState(false);
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [body, setBody] = useState<unknown>(null);
  const [createForm, setCreateForm] =
    useState<CreateFormState>(emptyCreateForm);
  const [creating, setCreating] = useState(false);
  const [createStatus, setCreateStatus] = useState<number | null>(null);
  const [createMessage, setCreateMessage] = useState<string | null>(null);
  const [createErrors, setCreateErrors] = useState<ApiFieldError[]>([]);
  const [createBody, setCreateBody] = useState<unknown>(null);

  async function fetchTasks(nextFilters: FilterState) {
    setLoading(true);
    setError(null);

    const params = new URLSearchParams();
    if (nextFilters.status) params.set("status", nextFilters.status);
    if (nextFilters.priority) params.set("priority", nextFilters.priority);
    if (nextFilters.search.trim())
      params.set("search", nextFilters.search.trim());

    const query = params.toString();

    try {
      const response = await fetch(
        query ? `/api/tasks?${query}` : "/api/tasks",
      );
      const payload: unknown = await response.json();
      setStatusCode(response.status);
      setBody(payload);
      if (!response.ok) {
        setError(readApiError(payload).message);
      }
    } catch (cause) {
      setStatusCode(null);
      setBody(null);
      setError(
        cause instanceof Error ? cause.message : "Could not reach the API.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function createTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreating(true);
    setCreateMessage(null);
    setCreateErrors([]);

    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: createForm.title,
          description: createForm.description.trim()
            ? createForm.description
            : undefined,
          priority: createForm.priority,
        }),
      });
      const payload: unknown = await response.json();
      setCreateStatus(response.status);
      setCreateBody(payload);

      if (!response.ok) {
        const apiError = readApiError(payload);
        setCreateMessage(apiError.message);
        setCreateErrors(apiError.details);
        return;
      }

      setCreateMessage("Task created.");
      setCreateForm(emptyCreateForm);
      await fetchTasks(filters);
    } catch (cause) {
      setCreateStatus(null);
      setCreateBody(null);
      setCreateMessage(
        cause instanceof Error ? cause.message : "Could not reach the API.",
      );
    } finally {
      setCreating(false);
    }
  }

  function fieldError(field: string) {
    return createErrors.find((item) => item.field === field)?.message;
  }

  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">API test</h1>
        <p className="text-muted text-sm">GET and POST /api/tasks</p>
      </div>

      <form
        className="border-border space-y-4 rounded-xl border bg-white p-4 shadow-sm sm:p-5"
        onSubmit={(event) => {
          event.preventDefault();
          void fetchTasks(filters);
        }}
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="space-y-1.5 text-sm font-medium">
            Status
            <select
              value={filters.status}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  status: event.target.value,
                }))
              }
              className="border-border w-full rounded-lg border bg-white px-3 py-2 text-sm font-normal outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/15"
            >
              <option value="">Any</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>
          </label>

          <label className="space-y-1.5 text-sm font-medium">
            Priority
            <select
              value={filters.priority}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  priority: event.target.value,
                }))
              }
              className="border-border w-full rounded-lg border bg-white px-3 py-2 text-sm font-normal outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/15"
            >
              <option value="">Any</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>

          <label className="space-y-1.5 text-sm font-medium">
            Search
            <input
              type="search"
              value={filters.search}
              placeholder="Title or description"
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  search: event.target.value,
                }))
              }
              className="border-border w-full rounded-lg border bg-white px-3 py-2 text-sm font-normal outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/15"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => void fetchTasks(emptyFilters)}
            className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white transition duration-200 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Fetch all tasks
          </button>
          <button
            type="submit"
            disabled={loading}
            className="border-border rounded-lg border bg-white px-3 py-1.5 text-sm font-medium transition duration-200 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Apply filters
          </button>
        </div>
      </form>

      <form
        className="border-border space-y-4 rounded-xl border bg-white p-4 shadow-sm sm:p-5"
        onSubmit={(event) => void createTask(event)}
      >
        <h2 className="text-base font-semibold">Create a task</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-sm font-medium">
            Title
            <input
              value={createForm.title}
              onChange={(event) =>
                setCreateForm((current) => ({
                  ...current,
                  title: event.target.value,
                }))
              }
              aria-invalid={fieldError("title") ? true : undefined}
              disabled={creating}
              className={`w-full rounded-lg border bg-white px-3 py-2 text-sm font-normal outline-none focus:ring-2 disabled:opacity-60 ${
                fieldError("title")
                  ? "border-red-400 focus:border-red-500 focus:ring-red-500/20"
                  : "border-border focus:border-slate-900 focus:ring-slate-900/15"
              }`}
            />
            {fieldError("title") ? (
              <span className="block text-sm font-normal text-red-600">
                {fieldError("title")}
              </span>
            ) : null}
          </label>

          <label className="space-y-1.5 text-sm font-medium">
            Priority
            <select
              value={createForm.priority}
              onChange={(event) =>
                setCreateForm((current) => ({
                  ...current,
                  priority: event.target.value,
                }))
              }
              aria-invalid={fieldError("priority") ? true : undefined}
              disabled={creating}
              className={`w-full rounded-lg border bg-white px-3 py-2 text-sm font-normal outline-none focus:ring-2 disabled:opacity-60 ${
                fieldError("priority")
                  ? "border-red-400 focus:border-red-500 focus:ring-red-500/20"
                  : "border-border focus:border-slate-900 focus:ring-slate-900/15"
              }`}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            {fieldError("priority") ? (
              <span className="block text-sm font-normal text-red-600">
                {fieldError("priority")}
              </span>
            ) : null}
          </label>

          <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
            Description <span className="text-muted font-normal">optional</span>
            <textarea
              rows={3}
              value={createForm.description}
              onChange={(event) =>
                setCreateForm((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              aria-invalid={fieldError("description") ? true : undefined}
              disabled={creating}
              className={`w-full resize-y rounded-lg border bg-white px-3 py-2 text-sm font-normal outline-none focus:ring-2 disabled:opacity-60 ${
                fieldError("description")
                  ? "border-red-400 focus:border-red-500 focus:ring-red-500/20"
                  : "border-border focus:border-slate-900 focus:ring-slate-900/15"
              }`}
            />
            {fieldError("description") ? (
              <span className="block text-sm font-normal text-red-600">
                {fieldError("description")}
              </span>
            ) : null}
          </label>
        </div>

        <button
          type="submit"
          disabled={creating}
          className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white transition duration-200 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {creating ? "Creating…" : "Create task"}
        </button>

        {createMessage ? (
          <p
            role="status"
            className={`text-sm ${createStatus === 201 ? "text-green-700" : "text-red-600"}`}
          >
            {createStatus ? `${createStatus}: ` : ""}
            {createMessage}
          </p>
        ) : null}
        {createErrors.length > 0 ? (
          <ul className="list-disc space-y-1 pl-5 text-sm text-red-600">
            {createErrors.map((item) => (
              <li key={`${item.field}-${item.message}`}>
                {item.field}: {item.message}
              </li>
            ))}
          </ul>
        ) : null}
        {createBody !== null ? (
          <pre className="overflow-auto rounded-xl bg-slate-950 p-4 text-sm leading-relaxed text-slate-100">
            {JSON.stringify(createBody, null, 2)}
          </pre>
        ) : null}
      </form>

      {error ? (
        <p role="alert" className="text-sm text-red-600">
          {statusCode ? `${statusCode}: ` : ""}
          {error}
        </p>
      ) : null}

      <div className="space-y-2">
        {loading ? <p className="text-muted text-sm">Loading…</p> : null}
        <p className="text-sm font-medium">
          Response
          {statusCode ? (
            <span className="text-muted font-normal"> · HTTP {statusCode}</span>
          ) : null}
        </p>
        <pre className="overflow-auto rounded-xl bg-slate-950 p-4 text-sm leading-relaxed text-slate-100">
          {body === null ? "No response yet." : JSON.stringify(body, null, 2)}
        </pre>
      </div>
    </section>
  );
}
