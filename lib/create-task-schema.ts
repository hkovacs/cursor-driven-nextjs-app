import { z } from "zod";
import { parseDateInput } from "@/lib/task-dates";
import { TaskPriority } from "@/types/task";

/** Body accepted by POST /api/tasks. */
export interface CreateTaskRequest {
  title: string;
  description?: string;
  priority: TaskPriority;
  /** Calendar date in `yyyy-mm-dd` form. */
  dueDate?: string;
}

/**
 * Validates a new task. Title is required and 1–100 characters.
 * Description is optional and at most 500 characters.
 * Priority must be "low", "medium", or "high".
 */
export const createTaskSchema = z.object({
  title: z
    .string("Title is required.")
    .trim()
    .min(1, "Title is required.")
    .max(100, "Title must be 100 characters or fewer."),
  description: z
    .string("Description must be a string.")
    .trim()
    .max(500, "Description must be 500 characters or fewer.")
    .optional(),
  priority: z.enum(
    TaskPriority,
    'Priority must be "low", "medium", or "high".',
  ),
  dueDate: z
    .string("Due date must be a date.")
    .trim()
    .refine((value) => parseDateInput(value) !== undefined, {
      message: "Enter a valid due date.",
    })
    .optional(),
});

export type CreateTaskData = z.infer<typeof createTaskSchema>;
