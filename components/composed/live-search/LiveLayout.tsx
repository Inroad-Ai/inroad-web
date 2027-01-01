import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";

export const LEAVE = "Still looking. You can leave this page and come back.";

/** A search on one page: what it is doing on top, its steps on the left, and what each one
 * found filling in on the right. */
export function LiveLayout({
  strip,
  rail,
  children,
}: {
  strip: ReactNode;
  rail: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="measured grid min-w-0 grid-cols-1 gap-6">
      {strip}
      {/* Not a grid until the steps are beside the results, or their row would end where they do
          and they could not stay put. */}
      <div className="min-w-0 split:grid split:grid-cols-[14.5rem_minmax(0,1fr)] split:gap-6">
        {rail}
        <div className="grid min-w-0 grid-cols-1 gap-8 pt-3 split:pt-0">{children}</div>
      </div>
    </div>
  );
}

/** Ends the running search and keeps what it has found. */
export function StopButton({ busy, onStop }: { busy: boolean; onStop: () => void }) {
  return (
    <Button size="sm" variant="quiet" icon={<Ic n="stop" />} loading={busy} onClick={onStop}>
      Stop search
    </Button>
  );
}
