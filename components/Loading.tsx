interface LoadingProps {
  /** Text announced to assistive tech and shown beside the spinner. */
  label?: string;
  /** Replaces the spinner with the task-list skeleton. */
  skeleton?: boolean;
}

export function Loading({ label = "Loading", skeleton = false }: LoadingProps) {
  if (skeleton) {
    return (
      <div
        className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
        aria-busy="true"
        aria-live="polite"
      >
        <p className="sr-only">{label}</p>
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="border-border h-40 animate-pulse rounded-xl border bg-white"
          />
        ))}
      </div>
    );
  }

  return (
    <span className="inline-flex items-center gap-2" role="status">
      <svg
        className="size-4 animate-spin motion-reduce:animate-none"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
          fill="none"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
        />
      </svg>
      <span>{label}</span>
    </span>
  );
}
