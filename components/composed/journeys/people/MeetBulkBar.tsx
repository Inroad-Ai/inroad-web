"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { actionError, bulkSetContacted, bulkSetNotRelevant } from "@/lib/data/meet-people";

/** The toolbar that replaces filters while people are picked. */
export function MeetBulkBar({
  count,
  goalId,
  pickedIds,
  onClear,
  onError,
}: {
  count: number;
  goalId: string | undefined;
  pickedIds: string[];
  onClear: () => void;
  onError: (message: string | null) => void;
}) {
  const [busy, setBusy] = useState<"contact" | "skip" | null>(null);
  const can = Boolean(goalId) && pickedIds.length > 0 && busy === null;

  const run = async (kind: "contact" | "skip", work: () => Promise<void>) => {
    setBusy(kind);
    onError(null);
    try {
      await work();
      onClear();
    } catch (caught) {
      onError(actionError(caught));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div
      role="region"
      aria-label={`${count} picked`}
      className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-2 rounded-card border border-accent/40 bg-accent-subtle px-3 py-2"
    >
      <span className="text-sm font-sans-semibold text-ink">
        <b className="text-ink">{count}</b> {count === 1 ? "person" : "people"} picked
      </span>
      <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
        <Button
          size="sm"
          variant="primary"
          icon={<Ic n="check" />}
          loading={busy === "contact"}
          disabled={!can}
          onClick={() => void run("contact", () => bulkSetContacted(goalId as string, pickedIds))}
        >
          Mark as contacted
        </Button>
        <Button
          size="sm"
          variant="quiet"
          icon={<Ic n="x" />}
          loading={busy === "skip"}
          disabled={!can}
          onClick={() =>
            void run("skip", () => bulkSetNotRelevant(goalId as string, pickedIds, true))
          }
        >
          Not relevant
        </Button>
        <Button size="sm" variant="ghost" onClick={onClear} disabled={busy !== null}>
          Clear
        </Button>
      </div>
    </div>
  );
}
