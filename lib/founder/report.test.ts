import { describe, expect, it } from "vitest";

import { bestKind, nextSteps, reportHeadline, share, usualDays } from "./report";
import type { FounderReport } from "./reports-api";

const empty: FounderReport = {
  totals: { found: 0, written: 0, sent: 0, answered: 0, calls: 0, won: 0 },
  reply_rate: null,
  weeks: [],
  by_kind: [],
  answer_times: [],
  left_out: [],
  drafts_waiting: 0,
  next_to_send: null,
};

describe("the founder report words", () => {
  it("says nothing was sent and suggests nothing before there is data", () => {
    expect(reportHeadline(empty)).toBe("You have not written to anyone yet");
    expect(nextSteps(empty)).toEqual([]);
  });

  it("names the best kind only when there are two to compare", () => {
    const one = { label: "Shops", written: 2, answered: 2 };
    expect(bestKind({ ...empty, by_kind: [one] })).toBeNull();
    expect(bestKind({ ...empty, by_kind: [one, { ...one, label: "Banks", answered: 0 }] })).toBe(
      "Shops",
    );
  });

  it("takes the middle answer time", () => {
    const times = [9, 4, 5].map((days) => ({ name: "x", days }));
    expect(usualDays({ ...empty, answer_times: times })).toBe(5);
    expect(usualDays({ ...empty, answer_times: times.slice(0, 1) })).toBeNull();
  });

  it("keeps a bar inside its row", () => {
    expect(share(1, 4)).toBe(25);
    expect(share(0, 0)).toBe(0);
  });
});
