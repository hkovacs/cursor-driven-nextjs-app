/**
 * Allowed priority levels for a task.
 * Validation: must be one of "low", "medium", or "high".
 */
export enum TaskPriority {
  Low = "low",
  Medium = "medium",
  High = "high",
}

/**
 * A single task item.
 *
 * Validation rules (enforced by application logic; TypeScript cannot
 * express string length, UUID format, or default values on an interface):
 * - `id` must be a UUID (RFC 4122), e.g. `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`.
 * - `title` is required and must be at most 100 characters.
 * - `description`, when present, must be at most 500 characters.
 * - `completed` defaults to `false` when a task is created.
 * - `priority` must be a {@link TaskPriority} value.
 * - `createdAt` and `updatedAt` are required timestamps.
 * - `dueDate`, when present, is a calendar date.
 * - `category` is optional.
 */
export interface Task {
  /**
   * Unique identifier for the task.
   * Validation: required; must be a UUID string (RFC 4122).
   */
  id: string;

  /**
   * Short name shown for the task.
   * Validation: required; maximum length 100 characters.
   */
  title: string;

  /**
   * Longer explanation of what the task involves.
   * Validation: optional; when set, maximum length 500 characters.
   */
  description?: string;

  /**
   * Whether the task has been finished.
   * Validation: required boolean. Default: `false`.
   * @default false
   */
  completed: boolean;

  /**
   * How urgent the task is relative to others.
   * Validation: required; one of "low", "medium", or "high".
   */
  priority: TaskPriority;

  /**
   * When the task was first created.
   * Validation: required; must be a valid Date.
   */
  createdAt: Date;

  /**
   * When the task was last modified.
   * Validation: required; must be a valid Date. Set to `createdAt` on creation
   * and updated whenever the task changes.
   */
  updatedAt: Date;

  /**
   * Calendar date the task should be finished.
   * Validation: optional. When set, must be a real calendar date.
   * A task is overdue when this date is before today and the task is not completed.
   */
  dueDate?: Date;

  /**
   * Optional grouping label (for example "work" or "personal").
   * Validation: optional; no length limit defined.
   */
  category?: string;
}
