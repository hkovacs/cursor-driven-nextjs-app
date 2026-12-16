"use client";

import { useEffect, useMemo, useState } from "react";
import { TaskCard } from "@/components/TaskCard";
import { TaskPriority, type Task } from "@/types/task";

export type TaskSort = "added" | "priority";

const priorityRank: Record<TaskPriority, number> = {
  [TaskPriority.High]: 0,
  [TaskPriority.Medium]: 1,
  [TaskPriority.Low]: 2,
};

export interface TaskListProps {
  tasks: Task[];
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  onToggleComplete: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

type TaskPhase = "enter" | "idle" | "exit";

interface VisibleTask {
  task: Task;
  phase: TaskPhase;
}

const EXIT_ANIMATION_MS = 180;

function tasksMatch(a: Task, b: Task): boolean {
  return (
    a.title === b.title &&
    a.description === b.description &&
    a.completed === b.completed &&
    a.priority === b.priority &&
    a.category === b.category &&
    a.createdAt.getTime() === b.createdAt.getTime() &&
    a.updatedAt.getTime() === b.updatedAt.getTime() &&
    a.dueDate?.getTime() === b.dueDate?.getTime()
  );
}

function sortTasks(tasks: Task[], sort: TaskSort): Task[] {
  if (sort !== "priority") return tasks;

  return [...tasks].sort(
    (left, right) =>
      priorityRank[left.priority] - priorityRank[right.priority] ||
      left.createdAt.getTime() - right.createdAt.getTime(),
  );
}

export function TaskList({
  tasks,
  isLoading = false,
  emptyTitle = "No tasks yet",
  emptyDescription = "Tasks you add will show up here.",
  onToggleComplete,
  onEdit,
  onDelete,
}: TaskListProps) {
  const [sort, setSort] = useState<TaskSort>("added");
  const orderedTasks = useMemo(() => sortTasks(tasks, sort), [tasks, sort]);
  const [visibleTasks, setVisibleTasks] = useState<VisibleTask[]>(() =>
    orderedTasks.map((task) => ({ task, phase: "idle" })),
  );

  useEffect(() => {
    setVisibleTasks((current) => {
      const currentById = new Map(current.map((item) => [item.task.id, item]));
      const incomingIds = new Set(orderedTasks.map((task) => task.id));
      let changed = false;
      const next: VisibleTask[] = [];

      for (const task of orderedTasks) {
        const existing = currentById.get(task.id);
        if (!existing) {
          changed = true;
          next.push({ task, phase: "enter" });
          continue;
        }

        const phase: TaskPhase =
          existing.phase === "exit" ? "enter" : existing.phase;
        if (phase !== existing.phase || !tasksMatch(existing.task, task)) {
          changed = true;
          next.push({ task, phase });
        } else {
          next.push(existing);
        }
      }

      for (const item of current) {
        if (incomingIds.has(item.task.id)) continue;
        changed = true;
        next.push(
          item.phase === "exit" ? item : { task: item.task, phase: "exit" },
        );
      }

      if (!changed) {
        const previousOrder = current
          .map((item) => `${item.task.id}:${item.phase}`)
          .join("|");
        const nextOrder = next
          .map((item) => `${item.task.id}:${item.phase}`)
          .join("|");
        if (previousOrder !== nextOrder) changed = true;
      }

      return changed ? next : current;
    });
  }, [orderedTasks]);

  useEffect(() => {
    if (!visibleTasks.some((item) => item.phase === "exit")) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const timeout = window.setTimeout(
      () => {
        setVisibleTasks((current) =>
          current.filter((item) => item.phase !== "exit"),
        );
      },
      reduceMotion ? 0 : EXIT_ANIMATION_MS,
    );

    return () => window.clearTimeout(timeout);
  }, [visibleTasks]);

  if (isLoading) {
    return (
      <div
        className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
        aria-busy="true"
        aria-live="polite"
      >
        <p className="sr-only">Loading tasks</p>
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="border-border h-40 animate-pulse rounded-xl border bg-white"
          />
        ))}
      </div>
    );
  }

  if (visibleTasks.length === 0) {
    return (
      <div className="border-border rounded-xl border border-dashed px-6 py-16 text-center">
        <p className="text-base font-medium">{emptyTitle}</p>
        <p className="text-muted mt-1 text-sm">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div
        role="group"
        aria-label="Sort tasks"
        className="border-border inline-flex rounded-lg border bg-white p-1"
      >
        {(
          [
            ["added", "Added"],
            ["priority", "Priority"],
          ] as const
        ).map(([value, label]) => {
          const selected = sort === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={selected}
              onClick={() => setSort(value)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition duration-200 ${
                selected
                  ? "bg-slate-900 text-white"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
      <ul className="grid list-none grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visibleTasks.map(({ task, phase }) => (
          <li
            key={task.id}
            className={`min-w-0 ${
              phase === "enter"
                ? "animate-task-enter"
                : phase === "exit"
                  ? "animate-task-exit pointer-events-none"
                  : ""
            }`}
          >
            <TaskCard
              task={task}
              onToggleComplete={onToggleComplete}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
