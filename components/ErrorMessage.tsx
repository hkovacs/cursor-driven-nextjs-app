import type { ApiErrorDetail } from "@/types/api-error";

interface ErrorMessageProps {
  message: string;
  details?: ApiErrorDetail[];
}

/** Page-level error. Field errors use {@link FieldError}. */
export function ErrorMessage({ message, details = [] }: ErrorMessageProps) {
  return (
    <div
      role="alert"
      className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      <p>{message}</p>
      {details.length > 0 ? (
        <ul className="mt-1 list-disc space-y-1 pl-5">
          {details.map((detail) => (
            <li key={`${detail.field}-${detail.message}`}>{detail.message}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

interface FieldErrorProps {
  id: string;
  message?: string;
}

/** Inline message tied to an input with `aria-describedby`. */
export function FieldError({ id, message }: FieldErrorProps) {
  if (!message) return null;
  return (
    <p id={id} className="text-sm text-red-600">
      {message}
    </p>
  );
}
