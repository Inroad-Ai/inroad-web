import { describe, expect, it } from "vitest";

import { OUTCOME_LABEL, outcomeLabel, outcomeUndoMessage, suggestNoReply } from "./outcomes";

const NOW = new Date("2026-11-30T12:00:00Z");
const contacted = {
  stage: "contacted" as const,
  outcome: null,
  contacted_at: "2026-11-20T12:00:00Z",
  updated_at: "2026-11-20T12:00:00Z",
};

describe("outcome labels", () => {
  it("names each outcome", () => {
    expect(OUTCOME_LABEL).toEqual({
      bounced: "Bounced",
      wrong_person: "Wrong person",
      no_reply: "No reply",
    });
    expect(outcomeLabel(null)).toBeNull();
    expect(outcomeLabel("no_reply")).toBe("No reply");
  });

  it("describes what the undo would reverse", () => {
    expect(outcomeUndoMessage("Ada", "bounced")).toBe("Marked Ada as Bounced.");
    expect(outcomeUndoMessage("Ada", null)).toBe("Cleared the outcome for Ada.");
  });
});

describe("suggestNoReply", () => {
  it("suggests after a week of silence", () => {
    expect(suggestNoReply(contacted, NOW)).toBe(true);
  });

  it("waits out the first week", () => {
    expect(suggestNoReply({ ...contacted, contacted_at: "2026-11-27T12:00:00Z" }, NOW)).toBe(false);
  });

  it("only applies to contacted people without an outcome", () => {
    expect(suggestNoReply({ ...contacted, stage: "replied" }, NOW)).toBe(false);
    expect(suggestNoReply({ ...contacted, stage: "found" }, NOW)).toBe(false);
    expect(suggestNoReply({ ...contacted, outcome: "bounced" }, NOW)).toBe(false);
  });

  it("falls back to the last update when there is no contact date", () => {
    expect(suggestNoReply({ ...contacted, contacted_at: null }, NOW)).toBe(true);
  });
});
