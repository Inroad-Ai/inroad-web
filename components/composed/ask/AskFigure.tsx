import type { ReactNode } from "react";

/** The frame around a table, chart or diagram: what it shows, and where its figures come from. */
export function AskFigure({
  title,
  unit,
  source,
  note,
  checked = true,
  children,
}: {
  title: string;
  /** A unit that is a word, such as "companies"; a sign is written on each figure instead. */
  unit?: string;
  source: string;
  note?: string;
  checked?: boolean;
  children: ReactNode;
}) {
  return (
    <figure className="min-w-0 animate-fade-in rounded-card border border-line bg-surface p-4">
      <figcaption className="mb-3 text-sm font-sans-semibold text-ink">
        {title}
        {unit && /^\p{L}/u.test(unit) ? (
          <span className="font-sans-regular text-ink-muted">, in {unit}</span>
        ) : null}
      </figcaption>
      {children}
      <p className="mt-3 text-xs text-ink-muted">
        {source ? `From ${source}.` : null}
        {checked ? null : " Worked out by Ask, not checked."}
        {note ? ` ${note}` : null}
      </p>
    </figure>
  );
}
