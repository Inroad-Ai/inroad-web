import type { ReactNode } from "react";

import { Ic } from "@/components/ui/kit";

/** A finished search with little or nothing to show: what happened and what to change. */
export function EndNotice({
  title,
  children,
  actions,
}: {
  title: string;
  children: ReactNode;
  actions: ReactNode;
}) {
  return (
    <section className="flex gap-3 rounded-card border border-line bg-surface-raised p-4">
      <span className="shrink-0 text-ink-muted">
        <Ic n="info" />
      </span>
      <div className="min-w-0">
        <h2 className="text-base font-sans-semibold text-ink">{title}</h2>
        <div className="mt-1 text-sm text-ink-muted">{children}</div>
        <div className="mt-3 flex flex-wrap items-center gap-2">{actions}</div>
      </div>
    </section>
  );
}
