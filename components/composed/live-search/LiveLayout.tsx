import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { StepRail, type RailStep } from "@/components/ui/StepRail";

import { sectionId } from "./ResultSection";

export const LEAVE = "You can leave this page and come back.";

/** The results of a pipeline, the same for all four: what the search is doing on top, its
 * steps on the left, and what each one found on the right, in the order of the steps. What the
 * person told us comes last in both. */
export function LiveLayout({
  band,
  steps,
  told,
  searching,
  children,
}: {
  /** The running search. Nothing once it has ended. */
  band?: ReactNode;
  steps: RailStep[];
  told?: RailStep;
  searching: boolean;
  children: ReactNode;
}) {
  return (
    <div className="measured grid min-w-0 grid-cols-1 gap-6 [&_button]:border-solid">
      {band}
      {/* Not a grid until the steps are beside the results, or their row would end where they do
          and they could not stay put. */}
      <div className="min-w-0 [--part-gap:3.5rem] split:grid split:grid-cols-[15.5rem_minmax(0,1fr)] split:gap-6 split:[--part-gap:var(--scroll-gap)]">
        <StepRail
          label={searching ? "What we are finding" : "What we found"}
          steps={steps}
          told={told}
          idOf={sectionId}
        />
        {/* Measured again: two cards side by side need the room of this column, not the page's. */}
        <div className="min-w-0 pt-3 split:pt-0">
          <div className="measured grid grid-cols-1 gap-8">{children}</div>
        </div>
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
