/** Marks a row that must be filled before the founder can continue. */
export function RequiredTag() {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full bg-ink/10 px-2 py-0.5 text-2xs font-sans-medium text-ink">
      Required
    </span>
  );
}
