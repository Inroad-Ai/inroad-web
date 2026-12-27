import type { ReactNode } from "react";

export type BadgeTone = "amber" | "teal" | "rose" | "neutral" | "success" | "warning";

const TONES: Record<BadgeTone, { pill: string; dot: string }> = {
  amber: {
    pill: "bg-accent-subtle text-accent-hover border-accent-line/60",
    dot: "bg-current",
  },
  teal: { pill: "bg-accent-subtle text-accent-hover border-accent-line/60", dot: "bg-current" },
  rose: { pill: "bg-muted-rose-subtle text-muted-rose border-muted-rose/20", dot: "bg-current" },
  neutral: { pill: "bg-surface-raised text-ink-muted border-line", dot: "bg-current" },
  success: { pill: "bg-success-subtle text-success border-success/20", dot: "bg-current" },
  warning: { pill: "bg-warning-subtle text-warning border-warning/20", dot: "bg-current" },
};

export function Badge({
  tone = "neutral",
  dot = false,
  children,
}: {
  tone?: BadgeTone;
  /** A leading dot in the tone's colour, for status rather than category. */
  dot?: boolean;
  children: ReactNode;
}) {
  const { pill, dot: dotColor } = TONES[tone];

  return (
    <span
      className={`inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-chip border px-2 font-sans text-xs font-sans-medium ${pill}`}
    >
      {dot ? (
        <span aria-hidden className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotColor}`} />
      ) : null}
      {children}
    </span>
  );
}
