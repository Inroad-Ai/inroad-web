import type { BatchApproveResult, WaitingDraft } from "@/lib/api-client/client";

export const draftKey = (d: Pick<WaitingDraft, "person_id" | "sequence_index">) =>
  `${d.person_id}:${d.sequence_index}`;

/** The people chosen, by step: the server schedules one step at a time. */
export function groupBySequence(
  items: Pick<WaitingDraft, "person_id" | "sequence_index">[],
  chosen: ReadonlySet<string>,
): Map<number, string[]> {
  const groups = new Map<number, string[]>();
  for (const item of items) {
    if (!chosen.has(draftKey(item))) continue;
    groups.set(item.sequence_index, [...(groups.get(item.sequence_index) ?? []), item.person_id]);
  }
  return groups;
}

export interface BatchSummary {
  scheduled: number;
  skipped: { person_id: string; message: string }[];
}

export function summarize(results: BatchApproveResult[]): BatchSummary {
  return {
    scheduled: results.reduce((n, r) => n + r.scheduled.length, 0),
    skipped: results.flatMap((r) =>
      r.skipped.map((s) => ({ person_id: s.person_id, message: s.message })),
    ),
  };
}
