import type { GoalWork, WorkItem } from "@/lib/api-client/client";

/** A company can be researched again under the same id, so the time it ended is part of it. */
export const endKey = (item: WorkItem): string => `${item.id}:${item.finished_at ?? ""}`;

/** What ended since the last look, newest first and one of each kind, so several companies
 * read at once make one notice. Drafts are left out: they are written while the person waits.
 * `seen` is null on the first look, when everything finished is old news. */
export function justFinished(work: GoalWork, seen: ReadonlySet<string> | null): WorkItem[] {
  if (!seen) return [];
  const kinds = new Set<string>();
  return work.finished.filter((item) => {
    if (item.kind === "draft" || seen.has(endKey(item)) || kinds.has(item.kind)) return false;
    kinds.add(item.kind);
    return true;
  });
}

/** The notices on screen once `ended` has been added: a newer one replaces its own kind. */
export function withFinished(shown: WorkItem[], ended: WorkItem[]): WorkItem[] {
  const kinds = new Set(ended.map((item) => item.kind));
  return [...ended, ...shown.filter((item) => !kinds.has(item.kind))];
}
