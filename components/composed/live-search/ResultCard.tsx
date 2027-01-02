import type { ReactNode } from "react";

import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { ItemCard } from "@/components/ui/ItemCard";
import { Ic } from "@/components/ui/kit";

/** One full card of a pipeline's first part: a company, a person, a job. Every pipeline says the
 * same things in the same places: who it is, how well it fits, one sentence, one reason, and
 * the next step. */
export function ResultCard({
  lead,
  title,
  sub,
  badge,
  checking = false,
  line,
  reason,
  warning,
  note,
  action,
}: {
  lead: ReactNode;
  title: ReactNode;
  /** What and where it is, in one quiet line. */
  sub?: ReactNode;
  badge?: { label: string; tone: BadgeTone } | null;
  /** Found, but not checked yet: no fit, reason or next step is shown as if it were known. */
  checking?: boolean;
  line?: ReactNode;
  /** One thing that speaks for it. */
  reason?: ReactNode;
  /** One thing that speaks against it. */
  warning?: ReactNode;
  note?: ReactNode;
  action?: ReactNode;
}) {
  const mark = checking ? { label: "Checking", tone: "neutral" as const } : badge;
  return (
    <ItemCard
      lead={lead}
      title={title}
      sub={sub}
      corner={mark ? <Badge tone={mark.tone}>{mark.label}</Badge> : null}
      footer={
        <div className="flex min-h-8 items-center justify-between gap-3">
          <span className="min-w-0 break-words text-xs text-ink-muted">
            {checking ? "We are still checking this one" : note}
          </span>
          {checking ? null : action}
        </div>
      }
    >
      {line ? <p className="mt-3 line-clamp-3 break-words text-ink">{line}</p> : null}
      {reason && !checking ? (
        <p className="mt-2 flex items-start gap-1.5 text-xs text-ink-muted">
          <span className="mt-0.5 shrink-0 text-success">
            <Ic n="check" size="xs" />
          </span>
          <span className="min-w-0 break-words">{reason}</span>
        </p>
      ) : null}
      {warning && !checking ? (
        <p className="mt-2 break-words text-xs text-warning">{warning}</p>
      ) : null}
    </ItemCard>
  );
}
