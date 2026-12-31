import { describe, expect, it } from "vitest";

import { findEvents, groupByDay, historyCsv, historyNumbers } from "./history";
import type { HistoryEvent } from "./reports-api";

const event = (id: string, at: Date, actor: "you" | "inroad" = "you"): HistoryEvent => ({
  id,
  at: at.toISOString(),
  kind: "email_sent",
  actor,
  by: actor === "you" ? "You" : "Finder",
  title: id,
  detail: "",
  steps: [],
});

const now = new Date(2027, 0, 13, 12, 0);

describe("groupByDay", () => {
  const events = [
    event("a", new Date(2027, 0, 13, 0, 0)),
    event("b", new Date(2027, 0, 12, 23, 59), "inroad"),
    event("c", new Date(2027, 0, 2, 9, 0)),
  ];

  it("splits into today, yesterday and before", () => {
    expect(groupByDay(events, now).map((g) => [g.title, g.events[0]?.id])).toEqual([
      ["Today", "a"],
      ["Yesterday", "b"],
      ["Before", "c"],
    ]);
  });

  it("drops empty days", () => {
    expect(groupByDay(events.slice(1, 2), now).map((g) => g.title)).toEqual(["Yesterday"]);
  });

  it("finds by who did it and by any word of it", () => {
    const ids = (...args: ["all" | "you" | "inroad", string]) =>
      findEvents(events, ...args).map((each) => each.id);
    expect(ids("inroad", "")).toEqual(["b"]);
    expect(ids("all", "finder")).toEqual(["b"]);
    expect(ids("you", "finder")).toEqual([]);
    expect(ids("all", "")).toHaveLength(3);
  });

  it("counts the last week and who did what", () => {
    expect(historyNumbers(events, now).map((each) => each.value)).toEqual([2, 2, 1]);
  });
});

describe("historyCsv", () => {
  it("quotes cells and disarms formulas", () => {
    const csv = historyCsv([{ ...event("x", now), title: '=1+"a"' }]);
    expect(csv.split("\r\n")[1]).toContain(`"'=1+""a"""`);
  });
});
