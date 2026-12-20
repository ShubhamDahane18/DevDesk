export function LoadingState({ label = "Loading..." }) {
  return (
    <div role="status" aria-live="polite" className="rounded-xl border border-slate-200 bg-white px-5 py-10 text-center text-sm text-slate-500">
      {label}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 sm:flex-row sm:items-center"
    >
      <p>{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="font-semibold underline underline-offset-2"
        >
          Try again
        </button>
      )}
    </div>
  );
}
