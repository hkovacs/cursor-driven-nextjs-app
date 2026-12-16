import type { ApiErrorDetail, AppError } from "@/types/api-error";

const friendlyMessages: Record<string, string> = {
  "Request validation failed.":
    "Please check the highlighted fields and try again.",
  "Could not retrieve tasks.": "We couldn't load your tasks. Please try again.",
  "Could not create the task.": "We couldn't save that task. Please try again.",
  "Request body must be JSON.": "The request wasn't valid. Please try again.",
};

function isDetail(value: unknown): value is ApiErrorDetail {
  return (
    !!value &&
    typeof value === "object" &&
    "field" in value &&
    "message" in value &&
    typeof value.field === "string" &&
    typeof value.message === "string"
  );
}

function friendlyMessage(message: string): string {
  return friendlyMessages[message] ?? message;
}

/** Turns an API JSON body into a message that is safe to show in the UI. */
export function parseApiError(payload: unknown, status?: number): AppError {
  if (
    payload &&
    typeof payload === "object" &&
    "error" in payload &&
    payload.error &&
    typeof payload.error === "object"
  ) {
    const error = payload.error;
    const code =
      "code" in error &&
      (error.code === "VALIDATION_ERROR" || error.code === "INTERNAL_ERROR")
        ? error.code
        : status && status >= 500
          ? "INTERNAL_ERROR"
          : "UNKNOWN";
    const rawMessage =
      "message" in error && typeof error.message === "string"
        ? error.message
        : "";
    const details =
      "details" in error && Array.isArray(error.details)
        ? error.details.filter(isDetail)
        : [];

    return {
      code,
      message:
        friendlyMessage(rawMessage) ||
        (code === "INTERNAL_ERROR"
          ? "Something went wrong. Please try again."
          : "The request didn't succeed. Please try again."),
      details,
      status,
    };
  }

  if (status && status >= 500) {
    return {
      code: "INTERNAL_ERROR",
      message: "Something went wrong. Please try again.",
      details: [],
      status,
    };
  }

  return {
    code: "UNKNOWN",
    message: "The request didn't succeed. Please try again.",
    details: [],
    status,
  };
}

export function networkError(): AppError {
  return {
    code: "NETWORK_ERROR",
    message:
      "We couldn't reach the server. Check your connection and try again.",
    details: [],
  };
}

export async function readFailedResponse(
  response: Response,
): Promise<AppError> {
  try {
    const payload: unknown = await response.json();
    return parseApiError(payload, response.status);
  } catch {
    return parseApiError(null, response.status);
  }
}
