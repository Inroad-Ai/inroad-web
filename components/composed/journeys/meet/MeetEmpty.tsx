import type { ReactNode } from "react";

import { Ic } from "@/components/ui/kit";

/** A page with nothing on it yet, drawn as in the design: what it is for, one
 * step, and on wide screens the shape of what will be there. */
export function MeetEmpty({
  icon,
  title,
  children,
  action,
  preview,
}: {
  icon: string;
  title: string;
  children: ReactNode;
  action: ReactNode;
  preview: ReactNode;
}) {
  return (
    <div className="grid items-center gap-12 py-6 lg:grid-cols-2 lg:py-16">
      <div className="grid justify-items-start gap-3">
        <span className="grid h-16 w-16 place-items-center rounded-card bg-accent-subtle text-accent shadow-sm">
          <Ic n={icon} size="l" />
        </span>
        <h2 className="mt-2 text-2xl text-ink">{title}</h2>
        <p className="max-w-md text-base text-ink-muted">{children}</p>
        <div className="mt-2 flex flex-wrap gap-2">{action}</div>
      </div>
      <div
        aria-hidden
        className="hidden rounded-card border border-line bg-surface p-6 shadow-pop lg:block"
      >
        <p className="mb-4 text-xs text-ink-faint">It will look like this</p>
        {preview}
      </div>
    </div>
  );
}
