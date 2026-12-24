import { describe, expect, it } from "vitest";

import { DATA } from "./data";
import { changeStage, leaveOut, setWatching } from "./list-actions";
import { shownColumns, toCsv } from "./list-columns";
import { checkAnswers } from "./list-facts";
import { filterGroups, optionsOf, passesFilters, takeAway, toggleOff } from "./list-filter";
import { listRows, newness, sortNames, viewTabs } from "./list-rows";
import { PIPELINE_KEYS } from "./types";
import { workStore } from "./work";

const all = { view: "All", sort: "", off: {}, word: "" };
const find = DATA.find.items;

describe("tabs", () => {
  it.each(PIPELINE_KEYS)("counts the same as the design for %s", (pipeline) => {
    expect(viewTabs(pipeline, DATA[pipeline].items)).toEqual(DATA[pipeline].views);
  });
});

describe("sorting", () => {
  it("puts today before January and January before December", () => {
    expect(newness("Today")).toBeGreaterThan(newness("3 Jan"));
    expect(newness("2 Jan")).toBeGreaterThan(newness("30 Dec"));
    expect(newness("30 Dec")).toBeGreaterThan(newness("26 Dec"));
  });
  it("sorts jobs by the day they close", () => {
    const days = listRows("job", DATA.job.items, { ...all, sort: "Closing first" }).map(
      (item) => item.daysLeft,
    );
    expect(days).toEqual([...days].sort((a, b) => (a ?? 0) - (b ?? 0)));
  });
  it.each(PIPELINE_KEYS)("never loses a row in %s", (pipeline) => {
    for (const sort of sortNames(pipeline)) {
      expect(listRows(pipeline, DATA[pipeline].items, { ...all, sort })).toHaveLength(
        DATA[pipeline].items.length,
      );
    }
  });
});

describe("filters and words", () => {
  it("offers a tick for every row", () => {
    for (const pipeline of PIPELINE_KEYS) {
      for (const group of filterGroups(pipeline)) {
        const sum = optionsOf(group, DATA[pipeline].items).reduce(
          (total, option) => total + option.count,
          0,
        );
        expect(sum).toBe(DATA[pipeline].items.length);
      }
    }
  });
  it("leaves out and brings back", () => {
    const off = toggleOff({}, "fit", "Strong");
    expect(find.filter((item) => passesFilters("find", item, off))).toHaveLength(11);
    expect(toggleOff(off, "fit", "Strong")).toEqual({});
  });
  it("says how many come back without one filter", () => {
    const off = { fit: ["Strong", "Good", "Partial"] };
    expect(takeAway("find", find, off)).toEqual([{ id: "fit", label: "No fit at all", back: 18 }]);
  });
  it("finds words in any order", () => {
    expect(
      listRows("find", find, { ...all, word: "ruiz marlow" }).map((item) => item.name),
    ).toEqual(["Marlow Energy"]);
  });
});

describe("download", () => {
  it("quotes commas and quotes, and never starts a formula", () => {
    const first = find[0];
    if (!first) throw new Error("no items");
    const columns = shownColumns("find", ["checks"]);
    const text = toCsv(columns, [{ ...first, name: 'A, "B"', why: "=1+1" }]);
    expect(text.split("\r\n")[0]).toBe("Company,Why now,Fit,Write to,Where it is,Newest");
    expect(text).toContain(`"A, ""B""",'=1+1,Strong`);
  });
  it("tells unknown from no", () => {
    const item = find.find((entry) => entry.name === "Redwood Clinics");
    expect(item && checkAnswers(item).map((check) => check.answer)).toEqual([
      "yes",
      "unknown",
      "yes",
      "yes",
      "yes",
    ]);
  });
});

describe("changes", () => {
  const work = () => workStore("find").get();
  const item = (name: string) => {
    const found = work().items.find((entry) => entry.name === name);
    if (!found) throw new Error(name);
    return found;
  };
  it("moves the card with the stage, and back", () => {
    const before = work();
    const undo = changeStage("find", item("Marlow Energy"), "Customer");
    expect(item("Marlow Energy").stage).toBe("Customer");
    expect(work().board[4]?.cards[0]?.name).toBe("Marlow Energy");
    expect(work().board[0]?.cards).toHaveLength(5);
    undo();
    expect(work()).toBe(before);
  });
  it("gives a new item a card", () => {
    const undo = changeStage("find", item("Fairmont Foods"), "Sent");
    expect(work().board[1]?.cards[0]?.name).toBe("Fairmont Foods");
    undo();
  });
  it("leaves out everywhere", () => {
    const undo = leaveOut("find", [item("Marlow Energy")]);
    expect(work().items).toHaveLength(17);
    expect(work().messages.find((message) => message.about === "Marlow Energy")?.status).toBe(
      "skipped",
    );
    undo();
    expect(work().items).toHaveLength(18);
  });
  it("watches a company", () => {
    const company = workStore("map")
      .get()
      .items.find((entry) => !entry.watching);
    if (!company) throw new Error("no company");
    const undo = setWatching("map", [company], true);
    expect(viewTabs("map", workStore("map").get().items)[0]?.count).toBe(8);
    undo();
  });
});
