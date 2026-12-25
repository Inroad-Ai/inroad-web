import { describe, expect, it } from "vitest";

import { DATA } from "./data";
import { filterHistory, groupHistory, historyAsText, kindOf } from "./history-list";
import { canUndo, historyMarks, takeBack } from "./history-undo";
import { rulesStores } from "./rules-store";
import { PIPELINE_KEYS } from "./types";
import { wordsStores } from "./words-store";

const entries = DATA.find.history;

describe("history", () => {
  it("filters by who, what and words", () => {
    expect(
      filterHistory(entries, "You", "Everything", "").every((entry) => entry.by === "You"),
    ).toBe(true);
    expect(filterHistory(entries, "All", "Everything", "hugo").map((entry) => entry.id)).toEqual([
      "you-kept-the-email-to-hugo-lind-for-later",
    ]);
    expect(filterHistory(entries, "All", "Rules and facts", "").map((entry) => entry.id)).toEqual([
      "you-changed-a-rule",
    ]);
    expect(filterHistory(entries, "All", "Everything", "zebra")).toEqual([]);
  });

  it("groups by day and loses nothing", () => {
    const groups = groupHistory(entries);
    expect(groups.map((group) => group.day)).toEqual(["Today", "Yesterday", "Before"]);
    expect(groups.flatMap((group) => group.entries)).toHaveLength(entries.length);
  });

  it("knows what kind each step is", () => {
    expect(entries.map(kindOf)).toContain("Calls");
    expect(historyAsText(entries, ["you-changed-a-rule"])).toContain(
      "You changed a rule (taken back)",
    );
  });

  it.each(PIPELINE_KEYS)("has a real step behind every Undo for %s", (pipeline) => {
    const offered = DATA[pipeline].history.filter((entry) => entry.action.kind === "undo");
    expect(offered.every(canUndo)).toBe(true);
  });

  it("takes a rule back and does it again", () => {
    const entry = entries.find((one) => one.id === "you-changed-a-rule");
    if (!entry) throw new Error("no entry");
    takeBack("find", entry, true);
    expect(wordsStores.of("find").get().noFriday).toBe(false);
    expect(historyMarks.of("find").get().undone).toEqual([entry.id]);
    takeBack("find", entry, false);
    expect(wordsStores.of("find").get().noFriday).toBe(true);
    expect(rulesStores.of("find").get().draft).toBeNull();
  });
});
