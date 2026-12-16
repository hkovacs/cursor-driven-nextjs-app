"use client";

import { useEffect, useMemo, useState } from "react";
import { AddTaskForm, type AddTaskFormData } from "@/components/AddTaskForm";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { loadTasks, saveTasks } from "@/lib/task-storage";
import {
  TaskFilter,
  type CompletionFilter,
  type PriorityFilter,
} from "@/components/TaskFilter";
import { TaskList } from "@/components/TaskList";
import { useToast } from "@/components/ToastProvider";
import { TaskPriority, type Task } from "@/types/task";

const sampleTasks: Task[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    title: "Draft the launch notes",
    description: "Cover priority colors, completion, and the empty state.",
    completed: false,
    priority: TaskPriority.High,
    createdAt: new Date("2026-12-01T09:00:00.000Z"),
    updatedAt: new Date("2026-12-01T09:00:00.000Z"),
    dueDate: new Date(2026, 11, 1),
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
    dueDate: new Date(2026, 11, 20),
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

type PendingConfirm = { kind: "delete"; task: Task } | { kind: "clear" } | null;

export default function DemoPage() {
  const { notify } = useToast();
  const [tasks, setTasks] = useState<Task[]>(sampleTasks);
  const [hydrated, setHydrated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [notice, setNotice] = useState("Showing sample tasks");
  const [status, setStatus] = useState<CompletionFilter>("all");
  const [priority, setPriority] = useState<PriorityFilter>("all");
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm>(null);

  const visibleTasks = useMemo(
    () =>
      tasks.filter((task) => {
        const matchesStatus =
          status === "all" ||
          (status === "active" && !task.completed) ||
          (status === "completed" && task.completed);
        const matchesPriority =
          priority === "all" || task.priority === priority;
        return matchesStatus && matchesPriority;
      }),
    [tasks, status, priority],
  );

  const filtersActive = status !== "all" || priority !== "all";

  useEffect(() => {
    const stored = loadTasks(sampleTasks);
    setTasks(stored);
    setNotice(
      stored === sampleTasks
        ? "Showing sample tasks"
        : "Tasks restored from this browser",
    );
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveTasks(tasks);
  }, [hydrated, tasks]);

  function handleToggleComplete(id: string) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed, updatedAt: new Date() }
          : task,
      ),
    );
  }

  function handleEdit(id: string) {
    const task = tasks.find((item) => item.id === id);
    notify({
      tone: "info",
      message: task
        ? `Editing “${task.title}” isn't available yet.`
        : "Editing isn't available yet.",
    });
  }

  function handleDelete(id: string) {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;
    setPendingConfirm({ kind: "delete", task });
  }

  function confirmPending() {
    if (!pendingConfirm) return;

    if (pendingConfirm.kind === "delete") {
      const { task } = pendingConfirm;
      setTasks((current) => current.filter((item) => item.id !== task.id));
      notify({ tone: "success", message: `Deleted “${task.title}”.` });
    } else {
      setTasks([]);
      notify({ tone: "success", message: "All tasks cleared." });
    }

    setPendingConfirm(null);
  }

  function handleCreate(data: AddTaskFormData) {
    const createdAt = new Date();
    const task: Task = {
      id: crypto.randomUUID(),
      title: data.title,
      description: data.description,
      completed: false,
      priority: data.priority,
      dueDate: data.dueDate,
      createdAt,
      updatedAt: createdAt,
    };
    setTasks((current) => [...current, task]);
    notify({ tone: "success", message: `Added “${data.title}”.` });
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Task list</h1>
          <p className="text-muted text-sm">{notice}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setPendingConfirm({ kind: "clear" })}
            disabled={tasks.length === 0}
            className="border-border rounded-lg border bg-white px-3 py-1.5 text-sm font-medium transition duration-200 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => setIsLoading((current) => !current)}
            aria-pressed={isLoading}
            className="border-border rounded-lg border bg-white px-3 py-1.5 text-sm font-medium transition duration-200 hover:bg-slate-50"
          >
            {isLoading ? "Show tasks" : "Show loading"}
          </button>
        </div>
      </div>

      <AddTaskForm onSubmit={handleCreate} />

      <TaskFilter
        status={status}
        priority={priority}
        onStatusChange={setStatus}
        onPriorityChange={setPriority}
      />

      <TaskList
        tasks={visibleTasks}
        isLoading={isLoading}
        emptyTitle={
          filtersActive && tasks.length > 0 ? "No matching tasks" : undefined
        }
        emptyDescription={
          filtersActive && tasks.length > 0
            ? "Try a different status or priority."
            : undefined
        }
        onToggleComplete={handleToggleComplete}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <ConfirmDialog
        open={pendingConfirm !== null}
        title={
          pendingConfirm?.kind === "delete"
            ? `Delete “${pendingConfirm.task.title}”?`
            : "Clear all tasks?"
        }
        description={
          pendingConfirm?.kind === "delete"
            ? "This removes the task from this browser. You can't undo it."
            : "This removes every task saved in this browser. You can't undo it."
        }
        confirmLabel={pendingConfirm?.kind === "clear" ? "Clear all" : "Delete"}
        onConfirm={confirmPending}
        onCancel={() => setPendingConfirm(null)}
      />
    </section>
  );
}
