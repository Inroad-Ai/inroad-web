"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { canCompare, compareHint, compareHref } from "@/lib/data/compare-people";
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

  const hint = compareHint(count);

  return (
    <div
      role="region"
      aria-label={`${count} picked`}
      className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-2 rounded-card border border-accent/40 bg-accent-subtle px-3 py-2 max-md:fixed max-md:inset-x-3 max-md:bottom-tabbar max-md:z-20 max-md:mb-3 max-md:shadow-pop"
    >
      <span className="text-sm font-sans-semibold text-ink">
        <b className="text-ink">{count}</b> {count === 1 ? "person" : "people"} picked
      </span>
      {hint ? <span className="text-sm text-ink-muted">{hint}</span> : null}
      <div className="flex flex-wrap items-center gap-2 max-sm:order-last max-sm:w-full max-sm:[&>*]:grow sm:ml-auto">
        {canCompare(count) ? (
          <Button size="sm" variant="quiet" icon={<Ic n="users" />} href={compareHref(pickedIds)}>
            Compare
          </Button>
        ) : null}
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
      </div>
      <Button
        size="sm"
        variant="ghost"
        className="max-sm:ml-auto"
        onClick={onClear}
        disabled={busy !== null}
      >
        Clear
      </Button>
    </div>
  );
}
