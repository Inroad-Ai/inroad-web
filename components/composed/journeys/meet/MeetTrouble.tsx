import type { ReactNode } from "react";

import { Ic } from "@/components/ui/kit";

/** Something is missing or went wrong: what, why, and one step. Goes at the top of the
 * page, so nobody has to scroll to find it. */
export function MeetTrouble({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div
      role="alert"
      className="flex gap-3 rounded-card border border-warning/30 bg-warning-subtle px-4 py-4"
    >
      <span className="shrink-0 text-warning">
        <Ic n="info" />
      </span>
      <div className="min-w-0">
        <p className="font-sans-semibold text-ink">{title}</p>
        <p className="mt-1 text-sm text-ink-muted">{children}</p>
        {action ? <div className="mt-3 flex flex-wrap gap-2">{action}</div> : null}
      </div>
    </div>
  );
}
