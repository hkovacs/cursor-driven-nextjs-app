export const TASK_TITLE_MAX_LENGTH = 100;
export const TASK_DESCRIPTION_MAX_LENGTH = 500;

/** Returns an error message, or null when the title is valid. */
export function validateTitle(value: string): string | null {
  const trimmed = value.trim();
  if (trimmed.length === 0) return "Title is required.";
  if (trimmed.length > TASK_TITLE_MAX_LENGTH) {
    return `Title must be ${TASK_TITLE_MAX_LENGTH} characters or fewer.`;
  }
  return null;
}

/** Returns an error message, or null when the description is valid. */
export function validateDescription(value: string): string | null {
  if (value.trim().length > TASK_DESCRIPTION_MAX_LENGTH) {
    return `Description must be ${TASK_DESCRIPTION_MAX_LENGTH} characters or fewer.`;
  }
  return null;
}
