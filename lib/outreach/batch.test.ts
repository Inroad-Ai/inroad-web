import { describe, expect, it } from "vitest";

import { draftKey, groupBySequence, summarize } from "./batch";

const items = [
  { person_id: "a", sequence_index: 0 },
  { person_id: "b", sequence_index: 0 },
  { person_id: "c", sequence_index: 1 },
];

describe("groupBySequence", () => {
  it("groups the chosen drafts by the step they are", () => {
    const chosen = new Set([draftKey(items[0]), draftKey(items[2])]);
    expect([...groupBySequence(items, chosen)]).toEqual([
      [0, ["a"]],
      [1, ["c"]],
    ]);
  });

  it("is empty when nothing is chosen", () => {
    expect(groupBySequence(items, new Set()).size).toBe(0);
  });
});

describe("summarize", () => {
  it("counts what was scheduled and keeps who was refused and why", () => {
    const slot = { person_id: "a", send_at: "2026-12-23T10:00:00Z" };
    const out = summarize([
      { scheduled: [slot, slot], skipped: [] },
      {
        scheduled: [],
        skipped: [{ person_id: "c", code: "x", message: "On your do-not-contact list." }],
      },
    ]);
    expect(out.scheduled).toBe(2);
    expect(out.skipped).toEqual([{ person_id: "c", message: "On your do-not-contact list." }]);
  });
});
