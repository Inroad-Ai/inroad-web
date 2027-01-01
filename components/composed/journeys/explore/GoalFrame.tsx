import type { ReactNode } from "react";

import { Panel } from "@/components/ui/Panel";

/** One industry, in any state: whose it is, its name, and what is known about it. */
export function GoalFrame({
  eyebrow,
  title,
  sub,
  aside,
  children,
}: {
  eyebrow: string;
  title: string;
  sub?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Panel>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-sans-semibold text-accent-hover">{eyebrow}</p>
          <h2 className="break-words text-lg font-sans-semibold text-ink">{title}</h2>
          {sub ? <p className="mt-1 text-sm text-ink-muted">{sub}</p> : null}
        </div>
        {aside}
      </div>
      {children}
    </Panel>
  );
}
