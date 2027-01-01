import { describe, expect, it } from "vitest";

import type { Goal } from "@/lib/workspace/types";

import {
  activeGoals,
  checkGoal,
  goalWords,
  hasRoom,
  inOrder,
  inPlaceOf,
  moveActive,
  moveGoal,
  overlap,
  pathName,
  starterIntent,
  starterTitle,
} from "./goals";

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

describe("starterTitle", () => {
  it("names a Meet people goal for who is met, and leaves the others as written", () => {
    expect(starterTitle("meet_people", "I want to meet climate founders")).toBe(
      "Meet Climate founders",
    );
    expect(starterTitle("job_seeker", "Find a backend role")).toBe("Find a backend role");
  });
});

describe("starterIntent", () => {
  it("gives Meet people the who and Explore the industry, from the sentence", () => {
    expect(starterIntent("meet_people", "  Product leaders who mentor  ")).toEqual({
      who: "Product leaders who mentor",
    });
    expect(starterIntent("explore", "Climate tech")).toEqual({ industry: "Climate tech" });
  });

  it("searches for the people, not for the wish", () => {
    expect(starterIntent("meet_people", "I want to meet climate tech founders in Berlin")).toEqual({
      who: "Climate tech founders in Berlin",
    });
    expect(starterIntent("meet_people", "Find product leaders who mentor")).toEqual({
      who: "Product leaders who mentor",
    });
    expect(starterIntent("meet_people", "Design hiring managers")).toEqual({
      who: "Design hiring managers",
    });
  });

  it("keeps each within what the API accepts", () => {
    const long = "x".repeat(400);
    expect((starterIntent("meet_people", long).who as string).length).toBe(200);
    expect((starterIntent("explore", long).industry as string).length).toBe(120);
  });

  it("needs nothing for the journeys that start from the profile", () => {
    expect(starterIntent("job_seeker", "Find a backend role")).toEqual({});
    expect(starterIntent("founder", "Sell to dentists")).toEqual({});
  });
});

describe("a goal that fits no path", () => {
  it("is saved with what the person wrote", () => {
    expect(starterIntent("general", "  find freelance design clients ")).toEqual({
      what: "find freelance design clients",
    });
  });

  it("keeps the name the recommender gave this kind of goal", () => {
    expect(
      starterIntent("general", "find design clients", { kind: " freelance clients " }),
    ).toEqual({
      what: "find design clients",
      kind: "freelance clients",
    });
  });
});

describe("details the recommender read from the sentence", () => {
  it("name the industry to explore instead of the whole sentence", () => {
    expect(
      starterIntent("explore", "Understand the children's book publishing industry in the UK", {
        industry: "children's book publishing",
      }),
    ).toEqual({ industry: "children's book publishing" });
  });

  it("name who to meet and where", () => {
    expect(
      starterIntent("meet_people", "I want to meet art directors in London", {
        who: "art directors at children's book publishers",
        where: "London",
      }),
    ).toEqual({ who: "art directors at children's book publishers", where: ["London"] });
  });
});

describe("the name of a goal's path", () => {
  it("is the name the recommender gave a goal on a new path", () => {
    const g = goal("g", "Find a research master's", {
      journey: "general",
      intent: { what: "x", kind: "Master's degree" },
    });
    expect(pathName(g)).toBe("Master's degree");
  });

  it("is the journey's own name otherwise", () => {
    expect(pathName(goal("g", "Backend roles"))).toBe("Find a job");
    expect(pathName(goal("g", "x", { journey: "general", intent: { what: "x" } }))).toBe(
      "Something else",
    );
  });
});

describe("moveActive", () => {
  const goals = [
    goal("a", "one"),
    goal("done", "two", { done: true }),
    goal("b", "three"),
    goal("paused", "four", { paused: true }),
  ];

  it("passes over goals that are not active", () => {
    expect(moveActive(goals, "b", -1)).toEqual(["b", "a", "done", "paused"]);
    expect(moveActive(goals, "a", 1)).toEqual(["done", "b", "a", "paused"]);
  });

  it("has nowhere to go at either end, or for a goal that is not active", () => {
    expect(moveActive(goals, "a", -1)).toBeNull();
    expect(moveActive(goals, "b", 1)).toBeNull();
    expect(moveActive(goals, "paused", -1)).toBeNull();
  });
});

describe("inOrder", () => {
  const goals = [goal("a", "one"), goal("b", "two"), goal("c", "three")];
  const ids = (list: Goal[]) => list.map((g) => g.id);

  it("puts the goals in the chosen order and leaves the original list alone", () => {
    expect(ids(inOrder(goals, ["c", "a", "b"]))).toEqual(["c", "a", "b"]);
    expect(ids(goals)).toEqual(["a", "b", "c"]);
  });

  it("keeps goals the order does not name after the rest, and skips ids that are gone", () => {
    expect(ids(inOrder(goals, ["b", "deleted"]))).toEqual(["b", "a", "c"]);
  });
});

describe("inPlaceOf", () => {
  it("puts the new goal where the old one was", () => {
    expect(inPlaceOf(["a", "b", "c"], "b", "new")).toEqual(["a", "new", "b", "c"]);
    expect(inPlaceOf(["a", "b", "new"], "a", "new")).toEqual(["new", "a", "b"]);
  });
});
