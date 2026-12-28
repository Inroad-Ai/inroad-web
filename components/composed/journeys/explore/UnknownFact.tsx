/** A fact sourcing did not find: a dash, so an empty cell never reads as a real zero. */
export function UnknownFact() {
  return (
    <span className="text-ink-muted">
      <span aria-hidden>&ndash;</span>
      <span className="sr-only">Not found</span>
    </span>
  );
}
