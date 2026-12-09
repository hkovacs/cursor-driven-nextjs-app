"use client";

import { useEffect, useState } from "react";
import { TaskCard } from "@/components/TaskCard";
import type { Task } from "@/types/task";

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
    a.updatedAt.getTime() === b.updatedAt.getTime()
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
  const [visibleTasks, setVisibleTasks] = useState<VisibleTask[]>(() =>
    tasks.map((task) => ({ task, phase: "idle" })),
  );

  useEffect(() => {
    setVisibleTasks((current) => {
      const incoming = new Map(tasks.map((task) => [task.id, task]));
      const seen = new Set<string>();
      let changed = false;
      const next: VisibleTask[] = [];

      for (const item of current) {
        const updated = incoming.get(item.task.id);
        seen.add(item.task.id);

        if (!updated) {
          if (item.phase === "exit") {
            next.push(item);
          } else {
            changed = true;
            next.push({ task: item.task, phase: "exit" });
          }
          continue;
        }

        const phase: TaskPhase = item.phase === "exit" ? "enter" : item.phase;
        if (phase !== item.phase || !tasksMatch(item.task, updated)) {
          changed = true;
          next.push({ task: updated, phase });
        } else {
          next.push(item);
        }
      }

      for (const task of tasks) {
        if (seen.has(task.id)) continue;
        changed = true;
        next.push({ task, phase: "enter" });
      }

      return changed ? next : current;
    });
  }, [tasks]);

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
  );
}
