export function LoadingSpinner({ label = 'Loading page...' }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[50vh] flex-col items-center justify-center gap-3 px-4 py-16 text-slate-600"
    >
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
