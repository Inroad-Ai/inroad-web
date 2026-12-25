import { describe, expect, it } from "vitest";

import { DATA } from "./data";
import {
  blockedBy,
  inList,
  lastName,
  previewRules,
  readRule,
  scoreOf,
  thanksToFirstTwo,
} from "./rules-preview";
import { candidatesFor, describeChange, firstRules as first } from "./rules-store";
import { PIPELINE_KEYS } from "./types";

describe.each(PIPELINE_KEYS)("the preview for %s", (pipeline) => {
  const all = candidatesFor(pipeline, DATA[pipeline].items);
  const saved = first(pipeline);

  it("changes nothing until a rule moves", () => {
    const preview = previewRules(all, saved, saved);
    expect(preview.enters).toEqual([]);
    expect(preview.leaves).toEqual([]);
    expect(preview.rows.every((row) => row.moved === 0)).toBe(true);
  });

  it("puts the five best ones of the design first", () => {
    const top = previewRules(all, saved, saved)
      .rows.slice(0, 5)
      .map((row) => row.name);
    expect(top.toSorted()).toEqual(DATA[pipeline].rules.preview.map(lastName).toSorted());
  });

  it("keeps out the ones that just missed", () => {
    const missed = all.slice(-3);
    expect(missed.every((entry) => !inList(entry, saved))).toBe(true);
  });

  it("counts the same ones as the menu, and none of them just missed", () => {
    const { items } = DATA[pipeline];
    const names = new Set(items.map((item) => item.name));
    expect(all.slice(-3).filter((entry) => names.has(lastName(entry.name)))).toEqual([]);
    if (pipeline !== "map") {
      expect(previewRules(all, saved, saved).rows).toHaveLength(items.length);
    }
  });

  it("lets one in by hand", () => {
    const name = all.at(-1)?.name ?? "";
    const preview = previewRules(all, saved, { ...saved, letIn: [...saved.letIn, name] });
    expect(preview.enters.map((entry) => entry.name)).toEqual([name]);
  });
});

describe("changing a rule for companies", () => {
  const all = candidatesFor("find", DATA.find.items);
  const saved = first("find");

  it("takes out those that only had that reason", () => {
    const preview = previewRules(all, saved, { ...saved, values: [1, 4, 5, 3, 2] });
    expect(preview.leaves.length).toBeGreaterThan(0);
    expect(preview.leaves.every((entry) => !entry.safe)).toBe(true);
  });

  it("brings in one that just missed", () => {
    const preview = previewRules(all, saved, { ...saved, values: [5, 4, 5, 5, 2] });
    expect(preview.enters.map((entry) => entry.name)).toContain("Ferndale Foods");
  });

  it("takes out what is always left out", () => {
    const preview = previewRules(all, saved, { ...saved, never: [...saved.never, "Energy"] });
    expect(preview.leaves.map((entry) => entry.name)).toContain("Marlow Energy");
  });

  it("counts what the first two rules bring", () => {
    const { count, all: total } = thanksToFirstTwo(all, saved);
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThanOrEqual(total);
  });
});

describe("scores and words", () => {
  it("does not count a rule set to ignore", () => {
    expect(scoreOf([5, 1], [5, 1])).toBe(5);
    expect(scoreOf([5, 1], [1, 1])).toBe(0);
  });

  it("finds a blocked thing in one or many forms", () => {
    expect(blockedBy(["Schools"], "A school in Leeds")).toBe("Schools");
    expect(blockedBy(["People who ask for no messages"], "Asks for no messages")).toBeTruthy();
    expect(blockedBy(["Schools"], "A shop")).toBe("");
  });

  it("reads a sentence", () => {
    expect(readRule("find", "hotels are not worth it", [5, 4, 5, 3, 2])).toEqual({
      kind: "never",
      text: "Hotels",
    });
    expect(readRule("job", "small teams matter most", [5, 4, 5, 2, 3])).toEqual({
      kind: "slider",
      index: 3,
      value: 5,
    });
    expect(readRule("map", "ignore news", [5, 3, 4, 2, 1])).toEqual({
      kind: "slider",
      index: 4,
      value: 1,
    });
    expect(readRule("meet", "hello", [5, 4, 5, 2, 3])).toEqual({ kind: "none" });
  });

  it("says what changed", () => {
    const from = first("job");
    expect(
      describeChange("job", from, { ...from, values: [5, 5, 5, 2, 3], never: ["Unpaid work"] }),
    ).toBe("Paid: very important. Allows: Night shifts");
  });
});
