import type { ReactNode } from "react";

import { PageHeader } from "@/components/ui/PageHeader";
import { StatStrip } from "@/components/ui/StatStrip";

/** Live work, History and Reports of every pipeline: what happened in one sentence, the numbers,
 * then the record itself with a side column where there is something to say about it. */
export function RecordPage({
  title,
  icon,
  info,
  actions,
  headline,
  advice,
  next,
  numbers = [],
  aside,
  children,
}: {
  title: string;
  icon: string;
  info: string;
  actions?: ReactNode;
  headline?: string;
  /** What to do about it. */
  advice?: string;
  /** The button that does it. */
  next?: ReactNode;
  numbers?: { value: ReactNode; label: string }[];
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 gap-4">
      <PageHeader title={title} icon={icon} info={info} actions={actions} />
      {headline ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-xl font-sans-semibold text-ink">{headline}</h2>
            {advice ? <p className="text-sm text-ink-muted">{advice}</p> : null}
          </div>
          {next}
        </div>
      ) : null}
      <StatStrip items={numbers} />
      {aside ? (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-main-side">
          <div className="grid min-w-0 grid-cols-1 gap-4">{children}</div>
          <aside className="grid min-w-0 grid-cols-1 gap-4 lg:sticky lg:top-sticky">{aside}</aside>
        </div>
      ) : (
        children
      )}
    </div>
  );
}
