"use client";

import { useState } from "react";
import { useForm, type RegisterOptions } from "react-hook-form";
import { parseDateInput } from "@/lib/task-dates";
import { TaskPriority } from "@/types/task";

/** Validation: required, maximum 100 characters. */
export const TASK_TITLE_MAX_LENGTH = 100;

/** Validation: optional, maximum 500 characters. */
export const TASK_DESCRIPTION_MAX_LENGTH = 500;

/**
 * Values stored by the form. Description is a string in the inputs and
 * becomes optional only after a successful submit.
 */
export interface AddTaskFormValues {
  title: string;
  description: string;
  priority: TaskPriority;
  /** Value from an HTML date input, or an empty string when unset. */
  dueDate: string;
}

/**
 * Task fields emitted after validation. The parent assigns id, dates, and
 * completed.
 */
export interface AddTaskFormData {
  title: string;
  description?: string;
  priority: TaskPriority;
  dueDate?: Date;
}

export interface AddTaskFormProps {
  onSubmit: (data: AddTaskFormData) => void | Promise<void>;
}

/** Typed react-hook-form rules for each field. */
export interface AddTaskFieldRules {
  title: RegisterOptions<AddTaskFormValues, "title">;
  description: RegisterOptions<AddTaskFormValues, "description">;
  priority: RegisterOptions<AddTaskFormValues, "priority">;
  dueDate: RegisterOptions<AddTaskFormValues, "dueDate">;
}

const priorityOptions = [
  TaskPriority.Low,
  TaskPriority.Medium,
  TaskPriority.High,
] as const;

export const addTaskFieldRules: AddTaskFieldRules = {
  title: {
    required: "Title is required.",
    validate: (value) => {
      const trimmed = (value ?? "").trim();
      if (trimmed.length === 0) return "Title is required.";
      if (trimmed.length > TASK_TITLE_MAX_LENGTH) {
        return `Title must be ${TASK_TITLE_MAX_LENGTH} characters or fewer.`;
      }
      return true;
    },
  },
  description: {
    validate: (value) =>
      (value ?? "").trim().length <= TASK_DESCRIPTION_MAX_LENGTH ||
      `Description must be ${TASK_DESCRIPTION_MAX_LENGTH} characters or fewer.`,
  },
  priority: {
    required: "Priority is required.",
    validate: (value) =>
      priorityOptions.some((option) => option === value) ||
      "Choose a priority.",
  },
  dueDate: {
    validate: (value) =>
      !value ||
      parseDateInput(value) !== undefined ||
      "Enter a valid due date.",
  },
};

const fieldClassName =
  "w-full rounded-lg border bg-white px-3 py-2 text-sm text-foreground transition duration-200 outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50";

function fieldClasses(hasError: boolean): string {
  return hasError
    ? `${fieldClassName} border-red-400 focus:border-red-500 focus:ring-red-500/20`
    : `${fieldClassName} border-border focus:border-slate-900 focus:ring-slate-900/15`;
}

export function AddTaskForm({ onSubmit }: AddTaskFormProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddTaskFormValues>({
    defaultValues: {
      title: "",
      description: "",
      priority: TaskPriority.Medium,
      dueDate: "",
    },
  });

  async function submit(values: AddTaskFormValues) {
    setSubmitError(null);
    setIsSaving(true);
    const description = values.description.trim();
    const dueDate = values.dueDate ? parseDateInput(values.dueDate) : undefined;

    try {
      await onSubmit({
        title: values.title.trim(),
        description: description.length > 0 ? description : undefined,
        priority: values.priority,
        dueDate,
      });
      reset();
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Could not add the task.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit(submit)}
      noValidate
      className="border-border space-y-4 rounded-xl border bg-white p-4 shadow-sm sm:p-5"
      aria-busy={isSaving}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="task-title" className="text-sm font-medium">
            Title
          </label>
          <input
            id="task-title"
            type="text"
            placeholder="What needs to be done?"
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? "task-title-error" : undefined}
            disabled={isSaving}
            className={fieldClasses(Boolean(errors.title))}
            {...register("title", addTaskFieldRules.title)}
          />
          {errors.title ? (
            <p id="task-title-error" className="text-sm text-red-600">
              {errors.title.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="task-priority" className="text-sm font-medium">
            Priority
          </label>
          <select
            id="task-priority"
            aria-invalid={errors.priority ? true : undefined}
            aria-describedby={
              errors.priority ? "task-priority-error" : undefined
            }
            disabled={isSaving}
            className={fieldClasses(Boolean(errors.priority))}
            {...register("priority", addTaskFieldRules.priority)}
          >
            {priorityOptions.map((priority) => (
              <option key={priority} value={priority}>
                {priority.charAt(0).toUpperCase() + priority.slice(1)}
              </option>
            ))}
          </select>
          {errors.priority ? (
            <p id="task-priority-error" className="text-sm text-red-600">
              {errors.priority.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="task-due-date" className="text-sm font-medium">
            Due date <span className="text-muted font-normal">optional</span>
          </label>
          <input
            id="task-due-date"
            type="date"
            aria-invalid={errors.dueDate ? true : undefined}
            aria-describedby={
              errors.dueDate ? "task-due-date-error" : undefined
            }
            disabled={isSaving}
            className={fieldClasses(Boolean(errors.dueDate))}
            {...register("dueDate", addTaskFieldRules.dueDate)}
          />
          {errors.dueDate ? (
            <p id="task-due-date-error" className="text-sm text-red-600">
              {errors.dueDate.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label htmlFor="task-description" className="text-sm font-medium">
            Description <span className="text-muted font-normal">optional</span>
          </label>
          <textarea
            id="task-description"
            rows={3}
            placeholder="Add a few details"
            aria-invalid={errors.description ? true : undefined}
            aria-describedby={
              errors.description ? "task-description-error" : undefined
            }
            disabled={isSaving}
            className={`${fieldClasses(Boolean(errors.description))} resize-y`}
            {...register("description", addTaskFieldRules.description)}
          />
          {errors.description ? (
            <p id="task-description-error" className="text-sm text-red-600">
              {errors.description.message}
            </p>
          ) : null}
        </div>
      </div>

      {submitError ? (
        <p role="alert" className="text-sm text-red-600">
          {submitError}
        </p>
      ) : null}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition duration-200 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? "Adding…" : "Add task"}
        </button>
      </div>
    </form>
  );
}
