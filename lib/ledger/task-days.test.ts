import { describe, expect, it } from "vitest";

import { dateValue, daysAway, groupTasks, labelFromValue, readTask, weekLoad } from "./task-days";

describe("daysAway", () => {
  it.each([
    ["Today", 0],
    ["Tomorrow", 1],
    ["Friday", 4],
    ["Monday", 7],
    ["Next week", 7],
    ["9 January", 4],
    ["1 March", 55],
    ["1 January", 361],
  ])("reads %s", (label, days) => expect(daysAway(label)).toBe(days));

  it("puts a day it cannot read last", () => expect(daysAway("some day")).toBe(1000));
});

describe("dates", () => {
  it("goes to a date input and back", () => {
    expect(dateValue("Friday")).toBe("2026-01-09");
    expect(labelFromValue("2026-01-09")).toBe("Friday");
    expect(labelFromValue("2026-03-01")).toBe("1 March");
  });
  it("does not take a day that has passed", () => expect(labelFromValue("2025-12-30")).toBe(""));
});

describe("groupTasks", () => {
  const tasks = ["1 March", "Today", "Friday", "Tomorrow", "This week", "Next week"].map((due) => ({
    due,
  }));

  it("groups by day, nearest first, and leaves empty groups out", () => {
    const groups = groupTasks(tasks);
    expect(groups.map((group) => group.name)).toEqual([
      "Today",
      "Tomorrow",
      "This week",
      "Next week",
      "After next week",
    ]);
    expect(groups[2]?.tasks.map((task) => task.due)).toEqual(["Friday", "This week"]);
    expect(groupTasks([{ due: "Today" }])).toHaveLength(1);
    expect(groupTasks([])).toEqual([]);
  });

  it("keeps every task exactly once", () =>
    expect(groupTasks(tasks).flatMap((group) => group.tasks)).toHaveLength(tasks.length));

  it("counts the working days of this week", () =>
    expect(weekLoad(tasks).map((day) => day.count)).toEqual([1, 1, 0, 0, 2]));
});

describe("readTask", () => {
  it.each([
    ["call Nora back on Friday", "Call Nora back", "Friday"],
    ["Tomorrow call Nora", "Call Nora", "Tomorrow"],
    ["send the notes by 9 march.", "Send the notes", "9 March"],
    ["Read the page next week", "Read the page", "Next week"],
    ["Call Nora", "Call Nora", null],
    ["Friday", "Friday", null],
  ])("reads %s", (sentence, title, due) => expect(readTask(sentence)).toEqual({ title, due }));
});
