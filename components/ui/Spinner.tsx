/** A small spinner for work in progress, announced as "Working". */
export function Spinner({ label = "Working" }: { label?: string }) {
  return (
    <span
      role="img"
      aria-label={label}
      className="inline-block h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-signal-amber border-t-transparent"
    />
  );
}
