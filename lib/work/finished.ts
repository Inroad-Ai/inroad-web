import type { GoalWork, WorkItem } from "@/lib/api-client/client";

/** A company can be researched again under the same id, so the time it ended is part of it. */
export const endKey = (item: WorkItem): string => `${item.id}:${item.finished_at ?? ""}`;

const endedAt = (item: WorkItem): number => Date.parse(item.finished_at ?? item.started_at);

/** When the newest of these ended, by the server's clock. */
export const newestEnd = (work: GoalWork): number => Math.max(0, ...work.finished.map(endedAt));

/** What was already over when the page opened. Only the last few are listed, so an older one
 * comes into the list when another leaves it, and `since` tells it from a new one. */
export interface Before {
  seen: ReadonlySet<string>;
  since: number;
}

/** What ended since the last look, newest first and one of each kind, so several companies
 * read at once make one notice. Drafts are left out: they are written while the person waits.
 * `before` is null on the first look, when everything finished is old news. */
export function justFinished(work: GoalWork, before: Before | null): WorkItem[] {
  if (!before) return [];
  const kinds = new Set<string>();
  return work.finished.filter((item) => {
    if (item.kind === "draft" || kinds.has(item.kind)) return false;
    if (before.seen.has(endKey(item)) || endedAt(item) <= before.since) return false;
    kinds.add(item.kind);
    return true;
  });
}

/** The notices on screen once `ended` has been added: a newer one replaces its own kind. */
export function withFinished(shown: WorkItem[], ended: WorkItem[]): WorkItem[] {
  const kinds = new Set(ended.map((item) => item.kind));
  return [...ended, ...shown.filter((item) => !kinds.has(item.kind))];
}
