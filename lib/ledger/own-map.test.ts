import { describe, expect, it } from "vitest";

import { briefBlocks, briefStore, readBriefRequest } from "./own-brief";
import { allChanges, changesHeadline, CHANGE_GROUPS, inGroup } from "./own-changes";
import { layoutMarket, MARKET, sizeOf } from "./own-market";

const brief = briefStore.getInitial();

describe("layoutMarket", () => {
  it("keeps every part once and puts the biggest first", () => {
    for (const by of [0, 1, 2]) {
      const columns = layoutMarket(MARKET, by);
      const parts = columns.flatMap((column) => column.parts);
      expect(new Set(parts).size).toBe(MARKET.length);
      expect(sizeOf(parts[0] ?? MARKET[MARKET.length - 1], by).value).toBe(
        Math.max(...MARKET.map((part) => sizeOf(part, by).value)),
      );
    }
  });
});

describe("changes", () => {
  const changes = allChanges({ read: [], checked: false, people: "" });
  it("puts each change in exactly one group", () => {
    for (const change of changes) {
      expect(CHANGE_GROUPS.slice(1).filter((group) => inGroup(change, group))).toHaveLength(1);
    }
  });
  it("counts today's price changes", () => {
    expect(changesHeadline(changes)).toBe("Three companies changed their price today");
    expect(changesHeadline([])).toBe("No price changed today");
  });
});

describe("readBriefRequest", () => {
  it("understands the usual wishes", () => {
    expect(readBriefRequest(brief, "make it shorter").part?.shorter).toBe(true);
    expect(readBriefRequest(brief, "add a chart").part?.chart).toBe(true);
    expect(readBriefRequest(brief, "remove the chart").part?.chart).toBe(false);
    expect(readBriefRequest(brief, "for my manager").part?.forManager).toBe(true);
    expect(readBriefRequest(brief, "replace Nine with Ten").part?.text).toContain("Ten of the 14");
    expect(readBriefRequest(brief, "add clinics like short contracts").part?.notes).toHaveLength(1);
  });
  it("says so when it does not understand", () => {
    expect(readBriefRequest(brief, "purple").part).toBeUndefined();
    const both = "take out the insurance row and say that small clinics decide in days";
    expect(readBriefRequest(brief, both)).toEqual({
      said: expect.stringContaining("We cannot do that here yet, so nothing changed"),
    });
    expect(readBriefRequest(brief, "replace Paris with Rome").part).toBeUndefined();
  });
  it("puts only written parts in the file", () => {
    const words = (value: typeof brief) => JSON.stringify(briefBlocks(value));
    expect(words(brief)).not.toContain("What could go wrong");
    expect(words({ ...brief, risk: "Clinics stop." })).toContain("What could go wrong");
  });
});
