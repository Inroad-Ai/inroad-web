import type { ReactNode } from "react";

const TONE = {
  teal: { edge: "border-l-signal-teal", eyebrow: "text-signal-teal" },
  amber: { edge: "border-l-signal-amber", eyebrow: "text-amber-ink" },
  neutral: { edge: "border-l-line-strong", eyebrow: "text-ink-muted" },
} as const;

/** The band at the top of Home that holds the goal's industry, in any state. */
export function GoalFrame({
  tone,
  eyebrow,
  title,
  sub,
  aside,
  children,
}: {
  tone: keyof typeof TONE;
  eyebrow: string;
  title: string;
  sub?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section
      aria-label="Your goal"
      className={`rounded-lg border border-l-4 border-line bg-surface p-5 sm:p-6 ${TONE[tone].edge}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className={`text-xs font-sans-semibold ${TONE[tone].eyebrow}`}>{eyebrow}</p>
          <h2 className="mt-1 font-serif text-2xl text-ink">{title}</h2>
          {sub ? <p className="mt-1 text-sm text-ink-muted">{sub}</p> : null}
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}
