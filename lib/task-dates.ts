import type { Task } from "@/types/task";

const DATE_INPUT = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Parse a value from an HTML date input (`yyyy-mm-dd`) into a local calendar date. */
export function parseDateInput(value: string): Date | undefined {
  const match = DATE_INPUT.exec(value.trim());
  if (!match) return undefined;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return undefined;
  }

  return date;
}

/** Format a calendar date for an HTML date input. */
export function formatDateInput(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** A task is overdue when its due date is before today and it is still open. */
export function isOverdue(
  task: Pick<Task, "dueDate" | "completed">,
  now = new Date(),
): boolean {
  if (!task.dueDate || task.completed) return false;

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const due = new Date(
    task.dueDate.getFullYear(),
    task.dueDate.getMonth(),
    task.dueDate.getDate(),
  );

  return due.getTime() < today.getTime();
}
