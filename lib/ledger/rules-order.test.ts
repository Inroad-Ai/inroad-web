import { afterEach, describe, expect, it } from "vitest";

import { DATA } from "./data";
import { listRows, sortNames } from "./list-rows";
import { byRules, followRules } from "./rules-order";
import { lastName, previewRules } from "./rules-preview";
import type { Rules } from "./rules-preview";
import { applyRules, candidatesFor, firstRules, rulesStores } from "./rules-store";
import { PIPELINE_KEYS } from "./types";
import type { Item, PipelineKey } from "./types";
import { workStore } from "./work";

const bestSort = (pipeline: PipelineKey) =>
  sortNames(pipeline).find((name) => name.startsWith("Best") || name === "By part") ?? "";
const listed = (pipeline: PipelineKey, items: Item[], rules: Rules) =>
  listRows(pipeline, followRules(pipeline, items, rules), {
    view: "All",
    sort: bestSort(pipeline),
    off: {},
    word: "",
    best: byRules(pipeline, items, rules),
  });
const chosen = (pipeline: PipelineKey, items: Item[], rules: Rules) =>
  previewRules(candidatesFor(pipeline, items), rules, rules).rows.map((row) => lastName(row.name));
const LEVELS = ["Strong", "Good", "Partial"];

/** The third rule on ignore and the last one on very important. */
const turned = (pipeline: PipelineKey): Rules => {
  const first = firstRules(pipeline);
  return {
    ...first,
    values: first.values.map((value, index) => (index === 2 ? 1 : index === 4 ? 5 : value)),
  };
};

describe.each(PIPELINE_KEYS)("the list and the rules in %s", (pipeline) => {
  const { items } = DATA[pipeline];

  // The ones that would come in are not in the list before the rules are saved.
  it.each([
    ["the first rules", firstRules(pipeline)],
    ["other rules", turned(pipeline)],
  ])("stand in the same order with %s", (_, rules) => {
    const names = listed(pipeline, items, rules).map((item) =>
      pipeline === "map" ? item.sub : item.name,
    );
    const shown = chosen(pipeline, items, rules);
    const both = [...new Set(names)].filter((name) => shown.includes(name));
    expect(both).toEqual(shown.filter((name) => names.includes(name)));
  });

  it("changes the order when the rules change", () => {
    const names = (rules: Rules) => listed(pipeline, items, rules).map((item) => item.name);
    expect(names(turned(pipeline))).not.toEqual(names(firstRules(pipeline)));
  });
});

describe("fit words for companies", () => {
  const { items } = DATA.find;
  const words = (rules: Rules) =>
    Object.fromEntries(followRules("find", items, rules).map((item) => [item.name, item.fit]));

  it("keeps the words of the example", () => {
    const now = words(firstRules("find"));
    expect(items.filter((item) => now[item.name] !== item.fit).map((item) => item.name)).toEqual(
      [],
    );
    expect(Object.values(now).filter((fit) => fit === "Strong")).toHaveLength(7);
  });

  it.each([
    ["the first rules", firstRules("find")],
    ["other rules", turned("find")],
  ])("agrees with the crosses with %s", (_, rules) => {
    for (const { fit, checks = [] } of followRules("find", items, rules)) {
      const crosses = checks.filter((check) => !check).length;
      if (crosses > 1) expect(fit).not.toBe("Strong");
      if (crosses > 2) expect(fit).toBe("Partial");
    }
  });

  it("never puts a weaker word above a stronger one", () => {
    const places = listed("find", items, turned("find")).map((item) => LEVELS.indexOf(item.fit));
    expect(places).toEqual(places.toSorted((a, b) => a - b));
  });

  it("follows the rules and finds the way back", () => {
    const changed = followRules("find", items, turned("find"));
    expect(changed.some((item, index) => item.fit !== items[index]?.fit)).toBe(true);
    const back = followRules("find", changed, firstRules("find"));
    expect(back.map((item) => item.fit)).toEqual(Object.values(words(firstRules("find"))));
  });

  it("leaves the words alone when every rule is on ignore", () => {
    expect(followRules("find", items, { ...firstRules("find"), values: [1, 1, 1, 1, 1] })).toBe(
      items,
    );
  });
});

describe("something new to leave out", () => {
  afterEach(() => {
    workStore("find").reset();
    rulesStores.of("find").reset();
  });
  const rules = { ...firstRules("find"), never: ["Schools", "Hotels"] };

  it("says who stays because you already wrote to them", () => {
    const { items } = DATA.find;
    const preview = previewRules(candidatesFor("find", items), firstRules("find"), rules);
    expect(preview.leaves).toEqual([]);
    expect(preview.stays.map((entry) => entry.name)).toEqual(["Larkspur Hotels"]);
  });

  it("takes away the ones with nothing sent, and undo brings them back", () => {
    const first = DATA.find.items[0];
    if (!first) throw new Error("no items");
    const added = { ...first, id: "elm", index: 99, name: "Elmwood Hotels", stage: "New" };
    workStore("find").set((work) => ({ ...work, items: [added, ...work.items] }));
    const names = () =>
      workStore("find")
        .get()
        .items.map((item) => item.name);
    const undo = applyRules("find", rules, workStore("find").get().items, "today");
    expect(names()).not.toContain("Elmwood Hotels");
    expect(names()).toContain("Larkspur Hotels");
    undo();
    expect(names()).toContain("Elmwood Hotels");
  });
});
