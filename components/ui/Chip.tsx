import type { ButtonHTMLAttributes } from "react";
import { CloseIcon } from "./Icons";

/** A small pill button: filled when chosen, dashed when it only offers to add something. */
export function Chip({
  selected = false,
  dashed = false,
  className = "",
  ...props
}: { selected?: boolean; dashed?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const look = selected
    ? "border border-accent-line bg-accent-subtle text-accent-hover"
    : dashed
      ? "border border-dashed border-line-strong text-ink-muted hover:text-ink"
      : "border border-line-strong bg-surface text-ink hover:bg-surface-raised";
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`inline-flex h-8 max-w-full touch:h-11 touch:px-4 items-center rounded-full px-3 text-sm font-sans-medium transition duration-fast ease-standard ${look} ${className}`}
      {...props}
    />
  );
}

/** The small x beside a chip that takes it away. Its own button, since a button can
 * not hold another one; the area that takes a
 * finger is 44px, wider than what shows. */
export function ChipRemove({
  label,
  onClick,
}: {
  /** Names what is removed, for screen readers. */
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="relative inline-grid h-6 w-6 shrink-0 touch:after:absolute touch:after:-inset-2.5 touch:after:content-[''] place-items-center rounded-full text-ink-muted transition duration-fast ease-standard hover:bg-ink/10 hover:text-ink"
    >
      <CloseIcon className="h-3.5 w-3.5" />
    </button>
  );
}
