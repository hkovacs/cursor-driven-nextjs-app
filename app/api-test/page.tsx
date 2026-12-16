"use client";

import { useState, type FormEvent } from "react";
import { ErrorMessage, FieldError } from "@/components/ErrorMessage";
import { Loading } from "@/components/Loading";
import { useToast } from "@/components/ToastProvider";
import { networkError, parseApiError } from "@/lib/api-error";
import { validateDescription, validateTitle } from "@/lib/task-form";
import type { AppError } from "@/types/api-error";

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

type PendingFetch = "all" | "filters" | null;

const emptyCreateForm: CreateFormState = {
  title: "",
  description: "",
  priority: "medium",
};

const emptyFilters: FilterState = {
  status: "",
  priority: "",
  search: "",
};

const fieldClassName =
  "w-full rounded-lg border bg-white px-3 py-2 text-sm font-normal outline-none transition duration-200 focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60";

function inputClass(invalid: boolean): string {
  return invalid
    ? `${fieldClassName} border-red-400 focus:border-red-500 focus:ring-red-500/20`
    : `${fieldClassName} border-border focus:border-slate-900 focus:ring-slate-900/15`;
}

export default function ApiTestPage() {
  const { notify } = useToast();
  const [filters, setFilters] = useState<FilterState>(emptyFilters);
  const [pendingFetch, setPendingFetch] = useState<PendingFetch>(null);
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [listError, setListError] = useState<AppError | null>(null);
  const [body, setBody] = useState<unknown>(null);
  const [createForm, setCreateForm] =
    useState<CreateFormState>(emptyCreateForm);
  const [creating, setCreating] = useState(false);
  const [createAttempted, setCreateAttempted] = useState(false);
  const [touched, setTouched] = useState({ title: false, description: false });
  const [createError, setCreateError] = useState<AppError | null>(null);
  const [createBody, setCreateBody] = useState<unknown>(null);

  const titleError = validateTitle(createForm.title);
  const descriptionError = validateDescription(createForm.description);
  const showTitleError = (touched.title || createAttempted) && titleError;
  const showDescriptionError =
    (touched.description || createAttempted) && descriptionError;
  const serverTitleError = createError?.details.find(
    (detail) => detail.field === "title",
  )?.message;
  const serverDescriptionError = createError?.details.find(
    (detail) => detail.field === "description",
  )?.message;
  const serverPriorityError = createError?.details.find(
    (detail) => detail.field === "priority",
  )?.message;

  async function fetchTasks(
    nextFilters: FilterState,
    action: PendingFetch,
    quiet = false,
  ) {
    if (!quiet) setPendingFetch(action);
    setListError(null);

    const params = new URLSearchParams();
    if (nextFilters.status) params.set("status", nextFilters.status);
    if (nextFilters.priority) params.set("priority", nextFilters.priority);
    if (nextFilters.search.trim()) {
      params.set("search", nextFilters.search.trim());
    }

    const query = params.toString();

    try {
      const response = await fetch(
        query ? `/api/tasks?${query}` : "/api/tasks",
      );
      const payload: unknown = await response.json();
      setStatusCode(response.status);
      setBody(payload);
      if (!response.ok) {
        const error = parseApiError(payload, response.status);
        setListError(error);
        notify({ tone: "error", message: error.message });
      }
    } catch {
      setStatusCode(null);
      setBody(null);
      const error = networkError();
      setListError(error);
      notify({ tone: "error", message: error.message });
    } finally {
      if (!quiet) setPendingFetch(null);
    }
  }

  async function createTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreateAttempted(true);
    setCreateError(null);

    if (titleError || descriptionError) {
      const fieldId = titleError ? "api-task-title" : "api-task-description";
      document.getElementById(fieldId)?.focus();
      notify({
        tone: "error",
        message: "Please check the highlighted fields and try again.",
      });
      return;
    }

    setCreating(true);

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
      setCreateBody(payload);

      if (!response.ok) {
        const error = parseApiError(payload, response.status);
        setCreateError(error);
        notify({ tone: "error", message: error.message });
        return;
      }

      setCreateForm(emptyCreateForm);
      setCreateAttempted(false);
      setTouched({ title: false, description: false });
      notify({ tone: "success", message: "Task created." });
      await fetchTasks(filters, null, true);
    } catch {
      const error = networkError();
      setCreateBody(null);
      setCreateError(error);
      notify({ tone: "error", message: error.message });
    } finally {
      setCreating(false);
    }
  }

  const loading = pendingFetch !== null;

  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">API test</h1>
        <p className="text-muted text-sm">GET and POST /api/tasks</p>
      </div>

      <form
        className="border-border space-y-4 rounded-xl border bg-white p-4 shadow-sm sm:p-5"
        aria-busy={loading}
        onSubmit={(event) => {
          event.preventDefault();
          void fetchTasks(filters, "filters");
        }}
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="space-y-1.5 text-sm font-medium">
            Status
            <select
              value={filters.status}
              disabled={loading}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  status: event.target.value,
                }))
              }
              className={inputClass(false)}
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
              disabled={loading}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  priority: event.target.value,
                }))
              }
              className={inputClass(false)}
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
              disabled={loading}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  search: event.target.value,
                }))
              }
              className={inputClass(false)}
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => void fetchTasks(emptyFilters, "all")}
            className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white transition duration-200 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pendingFetch === "all" ? (
              <Loading label="Loading tasks" />
            ) : (
              "Fetch all tasks"
            )}
          </button>
          <button
            type="submit"
            disabled={loading}
            className="border-border rounded-lg border bg-white px-3 py-1.5 text-sm font-medium transition duration-200 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pendingFetch === "filters" ? (
              <Loading label="Applying filters" />
            ) : (
              "Apply filters"
            )}
          </button>
        </div>
      </form>

      <form
        className="border-border space-y-4 rounded-xl border bg-white p-4 shadow-sm sm:p-5"
        aria-busy={creating}
        onSubmit={(event) => void createTask(event)}
      >
        <h2 className="text-base font-semibold">Create a task</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="api-task-title" className="text-sm font-medium">
              Title
            </label>
            <input
              id="api-task-title"
              value={createForm.title}
              onChange={(event) => {
                const title = event.target.value;
                setTouched((current) => ({ ...current, title: true }));
                setCreateForm((current) => ({ ...current, title }));
                setCreateError(null);
              }}
              aria-invalid={
                showTitleError || serverTitleError ? true : undefined
              }
              aria-describedby={
                showTitleError || serverTitleError
                  ? "api-task-title-error"
                  : undefined
              }
              disabled={creating}
              className={inputClass(
                Boolean(showTitleError || serverTitleError),
              )}
            />
            <FieldError
              id="api-task-title-error"
              message={showTitleError || serverTitleError}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="api-task-priority" className="text-sm font-medium">
              Priority
            </label>
            <select
              id="api-task-priority"
              value={createForm.priority}
              onChange={(event) => {
                const priority = event.target.value;
                setCreateForm((current) => ({ ...current, priority }));
                setCreateError(null);
              }}
              aria-invalid={serverPriorityError ? true : undefined}
              aria-describedby={
                serverPriorityError ? "api-task-priority-error" : undefined
              }
              disabled={creating}
              className={inputClass(Boolean(serverPriorityError))}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <FieldError
              id="api-task-priority-error"
              message={serverPriorityError}
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label
              htmlFor="api-task-description"
              className="text-sm font-medium"
            >
              Description{" "}
              <span className="text-muted font-normal">optional</span>
            </label>
            <textarea
              id="api-task-description"
              rows={3}
              value={createForm.description}
              onChange={(event) => {
                const description = event.target.value;
                setTouched((current) => ({ ...current, description: true }));
                setCreateForm((current) => ({ ...current, description }));
                setCreateError(null);
              }}
              aria-invalid={
                showDescriptionError || serverDescriptionError
                  ? true
                  : undefined
              }
              aria-describedby={
                showDescriptionError || serverDescriptionError
                  ? "api-task-description-error"
                  : undefined
              }
              disabled={creating}
              className={`${inputClass(Boolean(showDescriptionError || serverDescriptionError))} resize-y`}
            />
            <FieldError
              id="api-task-description-error"
              message={showDescriptionError || serverDescriptionError}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={creating}
          className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white transition duration-200 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {creating ? <Loading label="Creating" /> : "Create task"}
        </button>

        {createError ? (
          <ErrorMessage
            message={createError.message}
            details={createError.details}
          />
        ) : null}
        {createBody !== null ? (
          <pre className="overflow-auto rounded-xl bg-slate-950 p-4 text-sm leading-relaxed text-slate-100">
            {JSON.stringify(createBody, null, 2)}
          </pre>
        ) : null}
      </form>

      {listError ? (
        <ErrorMessage message={listError.message} details={listError.details} />
      ) : null}

      <div className="space-y-2">
        <p className="text-sm font-medium">
          Response
          {statusCode ? (
            <span className="text-muted font-normal"> · HTTP {statusCode}</span>
          ) : null}
        </p>
        <pre
          className="overflow-auto rounded-xl bg-slate-950 p-4 text-sm leading-relaxed text-slate-100"
          aria-busy={loading}
        >
          {loading
            ? "Loading…"
            : body === null
              ? "No response yet."
              : JSON.stringify(body, null, 2)}
        </pre>
      </div>
    </section>
  );
}
