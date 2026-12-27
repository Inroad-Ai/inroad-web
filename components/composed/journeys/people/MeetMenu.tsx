"use client";

import { barLevel, menuCounts, metProgress } from "@/lib/data/meet-menu";
import { useMeetMenu } from "@/lib/data/use-meet-menu";
import { useGoals } from "@/lib/workspace/goals";

export type MeetCount = "meet-people" | "meet-messages" | "meet-board";

const HEIGHTS = ["h-1", "h-1.5", "h-2", "h-3", "h-3.5"];

/** The number beside a Meet people menu entry. Mounted only there, so other journeys
 * read nothing. */
export function MeetNavCount({ of }: { of: MeetCount }) {
  const { active } = useGoals();
  return active?.journey === "meet_people" ? <Count of={of} goalId={active.id} /> : null;
}

function Count({ of, goalId }: { of: MeetCount; goalId: string }) {
  const menu = useMeetMenu(goalId);
  if (!menu) return null;
  const counts = menuCounts(menu.people);

  if (of === "meet-board") {
    const most = Math.max(...counts.columns.map((column) => column.count));
    if (!most) return null;
    return (
      <span className="n ml-auto text-xs text-ink-muted">
        <span aria-hidden className="flex h-3.5 items-end gap-0.5">
          {counts.columns.map((column) => (
            <span
              key={column.label}
              className={`w-1 rounded-sm ${column.count ? "bg-accent" : "bg-line-strong"} ${HEIGHTS[barLevel(column.count, most)]}`}
            />
          ))}
        </span>
        <span className="sr-only">
          {counts.columns.map((column) => `${column.label} ${column.count}`).join(", ")}
        </span>
      </span>
    );
  }

  if (of === "meet-messages") {
    return counts.messages ? (
      <span className="n ml-auto text-xs text-ink-muted">
        <span className="rounded-chip bg-accent-subtle px-1.5 py-0.5 font-sans-semibold text-accent-hover">
          {counts.messages}
        </span>
        <span className="sr-only"> to read</span>
      </span>
    ) : null;
  }

  return counts.people ? (
    <span className="n ml-auto text-xs text-ink-muted">{counts.people}</span>
  ) : null;
}

/** "2 of 5 people met", inside the pipeline card. */
export function MeetProgress({ goalId }: { goalId: string }) {
  const menu = useMeetMenu(goalId);
  if (!menu) return null;
  const progress = metProgress(menu.people, menu.toMeet);
  const single = progress.bars.length === 1;
  return (
    <span className="block basis-full">
      <span aria-hidden className="flex gap-1">
        {progress.bars.map((met, i) => (
          <span key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-on-ink/35">
            {single ? (
              <span
                className="block h-full rounded-full bg-on-ink"
                style={{ width: `${progress.share * 100}%` }}
              />
            ) : met ? (
              <span className="block h-full bg-on-ink" />
            ) : null}
          </span>
        ))}
      </span>
      <span className="mt-1.5 block text-xs">{progress.label}</span>
    </span>
  );
}
