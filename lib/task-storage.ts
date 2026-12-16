import { formatDateInput, parseDateInput } from "@/lib/task-dates";
import { TaskPriority, type Task } from "@/types/task";

const STORAGE_KEY = "task-manager.tasks";

interface StoredTask {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: TaskPriority;
  createdAt: string;
  updatedAt: string;
  dueDate?: string;
  category?: string;
}

function isPriority(value: unknown): value is TaskPriority {
  return (
    value === TaskPriority.Low ||
    value === TaskPriority.Medium ||
    value === TaskPriority.High
  );
}

function parseTimestamp(value: unknown): Date | undefined {
  if (typeof value !== "string") return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function parseStoredTask(value: unknown): Task | undefined {
  if (!value || typeof value !== "object") return undefined;

  const record = value as Partial<StoredTask>;
  const createdAt = parseTimestamp(record.createdAt);
  const updatedAt = parseTimestamp(record.updatedAt);

  if (
    typeof record.id !== "string" ||
    record.id.length === 0 ||
    typeof record.title !== "string" ||
    typeof record.completed !== "boolean" ||
    !isPriority(record.priority) ||
    !createdAt ||
    !updatedAt
  ) {
    return undefined;
  }

  const task: Task = {
    id: record.id,
    title: record.title,
    completed: record.completed,
    priority: record.priority,
    createdAt,
    updatedAt,
  };

  if (typeof record.description === "string" && record.description.length > 0) {
    task.description = record.description;
  }
  if (typeof record.category === "string" && record.category.length > 0) {
    task.category = record.category;
  }
  if (typeof record.dueDate === "string" && record.dueDate.length > 0) {
    const dueDate = parseDateInput(record.dueDate);
    if (!dueDate) return undefined;
    task.dueDate = dueDate;
  }

  return task;
}

function serializeTask(task: Task): StoredTask {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    completed: task.completed,
    priority: task.priority,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
    dueDate: task.dueDate ? formatDateInput(task.dueDate) : undefined,
    category: task.category,
  };
}

/** Read saved tasks. Returns `fallback` when storage is empty or unreadable. */
export function loadTasks(fallback: Task[]): Task[] {
  if (typeof window === "undefined") return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return fallback;

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return fallback;

    return parsed.flatMap((item) => {
      const task = parseStoredTask(item);
      return task ? [task] : [];
    });
  } catch {
    return fallback;
  }
}

/** Persist tasks for the next visit. Storage failures are ignored. */
export function saveTasks(tasks: Task[]): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(tasks.map(serializeTask)),
    );
  } catch {
    // Private mode or a full quota should not block editing tasks.
  }
}
