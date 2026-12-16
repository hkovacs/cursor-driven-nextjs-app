/** A single field problem returned by the API. */
export interface ApiErrorDetail {
  field: string;
  message: string;
}

/** JSON body for every unsuccessful API response. */
export interface ApiErrorBody {
  error: {
    code: "VALIDATION_ERROR" | "INTERNAL_ERROR";
    message: string;
    details?: ApiErrorDetail[];
  };
}

/**
 * Error the UI can render. Network failures never come from the API, so they
 * use `NETWORK_ERROR`. `UNKNOWN` covers a response that is not the API shape.
 */
export interface AppError {
  code: ApiErrorBody["error"]["code"] | "NETWORK_ERROR" | "UNKNOWN";
  message: string;
  details: ApiErrorDetail[];
  status?: number;
}
