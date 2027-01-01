import { describe, expect, it } from "vitest";

import {
  bestKind,
  bestReason,
  nextSteps,
  reasonLabel,
  reportAdvice,
  reportHeadline,
  reportNumbers,
  share,
  usualDays,
} from "./report";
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

  it("has a row of numbers once a company is found", () => {
    expect(reportNumbers(empty)).toEqual([]);
    const totals = { ...empty.totals, found: 9, written: 4 };
    expect(reportNumbers({ ...empty, totals }).map((each) => each.value)).toEqual([9, 4, 0, 0, 0]);
  });

  it("names the best kind only when there are two to compare", () => {
    const one = { label: "Shops", written: 2, answered: 2 };
    expect(bestKind({ ...empty, by_kind: [one] })).toBeNull();
    expect(bestKind({ ...empty, by_kind: [one, { ...one, label: "Banks", answered: 0 }] })).toBe(
      "Shops",
    );
  });

  it("puts the reason that works best first, when there are two to compare", () => {
    const refund = { label: "Refund problem", written: 2, answered: 2 };
    const agent = { label: "New AI agent", written: 3, answered: 1 };
    expect(bestReason(empty)).toBeNull();
    expect(bestReason({ ...empty, by_reason: [refund] })).toBeNull();
    expect(reportAdvice({ ...empty, by_reason: [refund, agent] })).toBe(
      'Emails about "Refund problem" work best. Write those first.',
    );
  });

  it("does not call a reason best after a single email", () => {
    const one = { label: "hiring", written: 1, answered: 1 };
    const agent = { label: "New AI agent", written: 3, answered: 1 };
    expect(bestReason({ ...empty, by_reason: [one, agent] })).toBe("New AI agent");
    expect(bestReason({ ...empty, by_reason: [one, one] })).toBeNull();
  });

  it("starts a reason with a capital letter", () => {
    expect(reasonLabel("hiring")).toBe("Hiring");
    expect(reasonLabel("AI answers")).toBe("AI answers");
    expect(reasonLabel("")).toBe("");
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
