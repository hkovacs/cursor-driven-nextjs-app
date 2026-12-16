interface EmptyStateProps {
  title: string;
  description?: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="border-border rounded-xl border border-dashed bg-white px-6 py-16 text-center">
      <div
        className="mx-auto flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-500"
        aria-hidden="true"
      >
        <svg className="size-6" viewBox="0 0 24 24" fill="none">
          <rect
            x="6"
            y="3"
            width="12"
            height="18"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M9 8h6M9 12h6M9 16h3"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <p className="mt-4 text-base font-medium">{title}</p>
      {description ? (
        <p className="text-muted mt-1 text-sm">{description}</p>
      ) : null}
    </div>
  );
}
