import { describe, expect, it } from "vitest";

import { groupByDay, historyCsv } from "./history";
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
    expect(groupByDay(events, "all", now).map((g) => [g.title, g.events[0]?.id])).toEqual([
      ["Today", "a"],
      ["Yesterday", "b"],
      ["Before", "c"],
    ]);
  });

  it("keeps only who was picked and drops empty days", () => {
    expect(groupByDay(events, "inroad", now).map((g) => g.title)).toEqual(["Yesterday"]);
  });
});

describe("historyCsv", () => {
  it("quotes cells and disarms formulas", () => {
    const csv = historyCsv([{ ...event("x", now), title: '=1+"a"' }]);
    expect(csv.split("\r\n")[1]).toContain(`"'=1+""a"""`);
  });
});
