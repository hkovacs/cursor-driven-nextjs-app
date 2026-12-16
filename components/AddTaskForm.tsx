"use client";

import { useState } from "react";
import { useForm, type RegisterOptions } from "react-hook-form";
import { ErrorMessage, FieldError } from "@/components/ErrorMessage";
import { Loading } from "@/components/Loading";
import { parseDateInput } from "@/lib/task-dates";
import {
  TASK_DESCRIPTION_MAX_LENGTH,
  TASK_TITLE_MAX_LENGTH,
  validateDescription,
  validateTitle,
} from "@/lib/task-form";
import { TaskPriority } from "@/types/task";

export { TASK_DESCRIPTION_MAX_LENGTH, TASK_TITLE_MAX_LENGTH };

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

const fieldOrder = ["title", "priority", "dueDate", "description"] as const;

export const addTaskFieldRules: AddTaskFieldRules = {
  title: {
    required: "Title is required.",
    validate: (value) => validateTitle(value ?? "") ?? true,
  },
  description: {
    validate: (value) => validateDescription(value ?? "") ?? true,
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
    watch,
    setFocus,
    formState: { errors, dirtyFields, isSubmitted },
  } = useForm<AddTaskFormValues>({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      title: "",
      description: "",
      priority: TaskPriority.Medium,
      dueDate: "",
    },
  });

  const titleValue = watch("title");
  const descriptionValue = watch("description");
  const titleError =
    errors.title && (dirtyFields.title || isSubmitted)
      ? errors.title.message
      : undefined;
  const descriptionError =
    errors.description && (dirtyFields.description || isSubmitted)
      ? errors.description.message
      : undefined;
  const priorityError =
    errors.priority && (dirtyFields.priority || isSubmitted)
      ? errors.priority.message
      : undefined;
  const dueDateError =
    errors.dueDate && (dirtyFields.dueDate || isSubmitted)
      ? errors.dueDate.message
      : undefined;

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
        error instanceof Error
          ? error.message
          : "We couldn't add that task. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit(submit, (fieldErrors) => {
        const firstInvalid = fieldOrder.find((name) => fieldErrors[name]);
        if (firstInvalid) setFocus(firstInvalid);
      })}
      noValidate
      className="border-border space-y-4 rounded-xl border bg-white p-4 shadow-sm sm:p-5"
      aria-busy={isSaving}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor="task-title" className="text-sm font-medium">
              Title
            </label>
            <span
              className={`text-xs ${
                titleValue.length > TASK_TITLE_MAX_LENGTH
                  ? "text-red-600"
                  : "text-muted"
              }`}
            >
              {titleValue.length}/{TASK_TITLE_MAX_LENGTH}
            </span>
          </div>
          <input
            id="task-title"
            type="text"
            placeholder="What needs to be done?"
            aria-invalid={titleError ? true : undefined}
            aria-describedby={titleError ? "task-title-error" : undefined}
            disabled={isSaving}
            className={fieldClasses(Boolean(titleError))}
            {...register("title", addTaskFieldRules.title)}
          />
          <FieldError id="task-title-error" message={titleError} />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="task-priority" className="text-sm font-medium">
            Priority
          </label>
          <select
            id="task-priority"
            aria-invalid={priorityError ? true : undefined}
            aria-describedby={priorityError ? "task-priority-error" : undefined}
            disabled={isSaving}
            className={fieldClasses(Boolean(priorityError))}
            {...register("priority", addTaskFieldRules.priority)}
          >
            {priorityOptions.map((priority) => (
              <option key={priority} value={priority}>
                {priority.charAt(0).toUpperCase() + priority.slice(1)}
              </option>
            ))}
          </select>
          <FieldError id="task-priority-error" message={priorityError} />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="task-due-date" className="text-sm font-medium">
            Due date <span className="text-muted font-normal">optional</span>
          </label>
          <input
            id="task-due-date"
            type="date"
            aria-invalid={dueDateError ? true : undefined}
            aria-describedby={dueDateError ? "task-due-date-error" : undefined}
            disabled={isSaving}
            className={fieldClasses(Boolean(dueDateError))}
            {...register("dueDate", addTaskFieldRules.dueDate)}
          />
          <FieldError id="task-due-date-error" message={dueDateError} />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor="task-description" className="text-sm font-medium">
              Description{" "}
              <span className="text-muted font-normal">optional</span>
            </label>
            <span
              className={`text-xs ${
                descriptionValue.length > TASK_DESCRIPTION_MAX_LENGTH
                  ? "text-red-600"
                  : "text-muted"
              }`}
            >
              {descriptionValue.length}/{TASK_DESCRIPTION_MAX_LENGTH}
            </span>
          </div>
          <textarea
            id="task-description"
            rows={3}
            placeholder="Add a few details"
            aria-invalid={descriptionError ? true : undefined}
            aria-describedby={
              descriptionError ? "task-description-error" : undefined
            }
            disabled={isSaving}
            className={`${fieldClasses(Boolean(descriptionError))} resize-y`}
            {...register("description", addTaskFieldRules.description)}
          />
          <FieldError id="task-description-error" message={descriptionError} />
        </div>
      </div>

      {submitError ? <ErrorMessage message={submitError} /> : null}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition duration-200 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? <Loading label="Adding" /> : "Add task"}
        </button>
      </div>
    </form>
  );
}
