"use client";

import { isOverdue } from "@/lib/task-dates";
import type { Task } from "@/types/task";
import { TaskPriority } from "@/types/task";

export interface TaskCardProps {
  task: Task;
  onToggleComplete: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

const priorityStyles: Record<
  TaskPriority,
  { badge: string; bar: string; label: string }
> = {
  [TaskPriority.High]: {
    badge: "bg-red-100 text-red-800",
    bar: "bg-red-500",
    label: "High",
  },
  [TaskPriority.Medium]: {
    badge: "bg-yellow-100 text-yellow-800",
    bar: "bg-yellow-400",
    label: "Medium",
  },
  [TaskPriority.Low]: {
    badge: "bg-green-100 text-green-800",
    bar: "bg-green-500",
    label: "Low",
  },
};

function formatCreatedAt(date: Date): string {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function TaskCard({
  task,
  onToggleComplete,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const priority = priorityStyles[task.priority];
  const checkboxId = `task-${task.id}-completed`;
  const createdLabel = formatCreatedAt(task.createdAt);
  const overdue = isOverdue(task);
  const dueLabel = task.dueDate ? formatCreatedAt(task.dueDate) : null;

  return (
    <article
      className={`@container flex h-full gap-3 rounded-xl border bg-white p-4 shadow-sm transition duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md @sm:gap-4 @sm:p-5 ${
        task.completed ? "opacity-60" : "opacity-100"
      } ${overdue ? "border-red-400" : "border-border"}`}
    >
      <div
        className={`w-1 shrink-0 self-stretch rounded-full ${priority.bar}`}
        aria-hidden
      />

      <div className="flex min-w-0 flex-1 flex-col gap-3 @sm:flex-row @sm:items-start @sm:justify-between">
        <div className="flex min-w-0 flex-1 gap-3">
          <input
            id={checkboxId}
            type="checkbox"
            checked={task.completed}
            onChange={() => onToggleComplete(task.id)}
            className="mt-1 size-4 shrink-0 rounded border-slate-300 accent-slate-900 transition duration-200"
          />

          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor={checkboxId}
                className={`cursor-pointer text-base font-medium transition-all duration-300 ${
                  task.completed
                    ? "text-muted line-through decoration-2"
                    : overdue
                      ? "text-red-700"
                      : "text-foreground"
                }`}
              >
                {task.title}
              </label>
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${priority.badge}`}
              >
                {priority.label}
              </span>
            </div>

            {task.description ? (
              <p
                className={`text-sm leading-relaxed ${
                  task.completed ? "text-slate-400" : "text-muted"
                }`}
              >
                {task.description}
              </p>
            ) : null}

            <p className="text-muted text-xs transition-colors duration-300">
              Created{" "}
              <time dateTime={task.createdAt.toISOString()}>
                {createdLabel}
              </time>
              {dueLabel && task.dueDate ? (
                <>
                  {" "}
                  ·{" "}
                  <span
                    className={overdue ? "font-medium text-red-600" : undefined}
                  >
                    {overdue ? "Overdue" : "Due"}{" "}
                    <time dateTime={task.dueDate.toISOString()}>
                      {dueLabel}
                    </time>
                  </span>
                </>
              ) : null}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 gap-2 pl-7 @sm:pl-0">
          <button
            type="button"
            onClick={() => onEdit(task.id)}
            className="border-border text-foreground rounded-lg border bg-white px-3 py-1.5 text-sm font-medium transition duration-200 hover:border-slate-300 hover:bg-slate-50"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => onDelete(task.id)}
            aria-label={`Delete ${task.title}`}
            className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-red-700 transition duration-200 hover:border-red-300 hover:bg-red-50"
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}
