"use client";

import { TaskPriority } from "@/types/task";

export type CompletionFilter = "all" | "active" | "completed";

export type PriorityFilter = TaskPriority | "all";

export interface TaskFilterProps {
  status: CompletionFilter;
  priority: PriorityFilter;
  onStatusChange: (status: CompletionFilter) => void;
  onPriorityChange: (priority: PriorityFilter) => void;
}

const statusOptions: { value: CompletionFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
];

const priorityOptions: { value: PriorityFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: TaskPriority.Low, label: "Low" },
  { value: TaskPriority.Medium, label: "Medium" },
  { value: TaskPriority.High, label: "High" },
];

export function TaskFilter({
  status,
  priority,
  onStatusChange,
  onPriorityChange,
}: TaskFilterProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <div
        role="group"
        aria-label="Filter by status"
        className="border-border inline-flex w-full rounded-lg border bg-white p-1 sm:w-auto"
      >
        {statusOptions.map((option) => {
          const selected = status === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              onClick={() => onStatusChange(option.value)}
              className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition duration-200 sm:flex-none ${
                selected
                  ? "bg-slate-900 text-white"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <label className="flex items-center gap-2 text-sm">
        <span className="text-muted">Priority</span>
        <select
          value={priority}
          onChange={(event) =>
            onPriorityChange(event.target.value as PriorityFilter)
          }
          aria-label="Filter by priority"
          className="border-border text-foreground w-full rounded-lg border bg-white px-3 py-1.5 text-sm transition duration-200 outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/15 sm:w-auto"
        >
          {priorityOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
