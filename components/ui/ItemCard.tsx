import type { ReactNode } from "react";

/** One thing in a grid of cards: a company, a competitor, an investor, a campaign. Every such
 * card has its logo, name and line in the same places, and its next step at the bottom. */
export function ItemCard({
  lead,
  title,
  sub,
  corner,
  tone = "plain",
  footer,
  children,
}: {
  /** A logo, a photo or an icon. */
  lead?: ReactNode;
  title: ReactNode;
  /** One quiet line under the name. */
  sub?: ReactNode;
  /** A badge or small links, opposite the name. */
  corner?: ReactNode;
  /** `accent` is for the few worth starting with. */
  tone?: "plain" | "accent";
  /** The next step. Stays at the bottom, so it lines up along a row. */
  footer?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <article
      className={`flex h-full min-w-0 flex-col rounded-card border bg-surface p-4 text-sm shadow-sm ${
        tone === "accent"
          ? "border-accent-line bg-gradient-to-b from-surface to-accent-subtle"
          : "border-line"
      }`}
    >
      <div className="flex items-start gap-3">
        {lead}
        <div className="min-w-0 flex-1 self-center">
          <h3 className="break-words text-base font-sans-semibold text-ink">{title}</h3>
          {sub ? <div className="text-xs text-ink-muted">{sub}</div> : null}
        </div>
        {corner}
      </div>
      {children}
      {footer ? <div className="mt-auto pt-3">{footer}</div> : null}
    </article>
  );
}
