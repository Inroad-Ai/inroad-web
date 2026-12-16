import { describe, expect, it } from "vitest";

import type { Goal } from "@/lib/workspace/types";

import { activeGoals, checkGoal, goalWords, hasRoom, moveGoal, overlap } from "./goals";

const goal = (id: string, text: string, extra: Partial<Goal> = {}): Goal => ({
  id,
  text,
  journey: "job_seeker",
  paused: false,
  createdAt: 0,
  ...extra,
});

describe("goalWords", () => {
  it("drops filler, punctuation and plurals", () => {
    expect(goalWords("I want to find a backend role!")).toEqual(["backend", "role"]);
    expect(goalWords("Find customers")).toEqual(["customer"]);
  });
});

describe("overlap", () => {
  it("is 1 for the same words and 0 for none", () => {
    expect(overlap(["a", "b"], ["b", "a"])).toBe(1);
    expect(overlap(["a"], ["b"])).toBe(0);
  });
});

describe("checkGoal", () => {
  const goals = [goal("1", "Find a backend role in Europe")];

  it("rejects text that is too short or too long", () => {
    expect(checkGoal("short", goals)).toMatchObject({ ok: false, reason: "short" });
    expect(checkGoal("x".repeat(161), goals)).toMatchObject({ ok: false, reason: "long" });
  });

  it("blocks the same goal even when worded with filler", () => {
    expect(checkGoal("I want to find a backend role in Europe.", goals)).toMatchObject({
      ok: false,
      reason: "duplicate",
    });
  });

  it("warns about a close goal but lets it through on request", () => {
    const check = checkGoal("Find a backend role in Berlin Europe", goals);
    expect(check).toMatchObject({ ok: false, reason: "similar", canOverride: true });
  });

  it("allows a different goal in the same journey", () => {
    expect(checkGoal("Find customers for my clinic software", goals)).toEqual({ ok: true });
  });

  it("allows editing a goal to its own text", () => {
    expect(checkGoal("Find a backend role in Europe", goals, "1")).toEqual({ ok: true });
  });

  it("compares against paused and finished goals too", () => {
    const withDone = [goal("1", "Learn about climate tech", { done: true })];
    expect(checkGoal("Learn about climate tech", withDone)).toMatchObject({ reason: "duplicate" });
  });
});

describe("limits", () => {
  it("counts only active goals", () => {
    const goals = [
      goal("1", "one goal here ok"),
      goal("2", "two goal here ok", { paused: true }),
      goal("3", "three goal here", { done: true }),
    ];
    expect(activeGoals(goals)).toHaveLength(1);
    expect(hasRoom(goals)).toBe(true);
  });

  it("has no room at three active goals", () => {
    const goals = [goal("1", "aaa bbb ccc"), goal("2", "ddd eee fff"), goal("3", "ggg hhh iii")];
    expect(hasRoom(goals)).toBe(false);
  });
});

describe("moveGoal", () => {
  it("moves one goal to a new place and keeps the rest in order", () => {
    expect(moveGoal(["a", "b", "c"], 2, 0)).toEqual(["c", "a", "b"]);
    expect(moveGoal(["a", "b", "c"], 0, 1)).toEqual(["b", "a", "c"]);
  });

  it("ignores a move off either end", () => {
    expect(moveGoal(["a", "b"], 0, -1)).toEqual(["a", "b"]);
    expect(moveGoal(["a", "b"], 1, 2)).toEqual(["a", "b"]);
  });
});
