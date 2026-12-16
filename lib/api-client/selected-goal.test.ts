import { afterEach, describe, expect, it, vi } from "vitest";

import { GOAL_HEADER, setSelectedGoal, withSelectedGoal } from "./selected-goal";

afterEach(() => setSelectedGoal(null));

describe("withSelectedGoal", () => {
  it("adds the selected goal to requests, plain and typed-client alike", () => {
    setSelectedGoal("6f1c2d6a-1111-4222-8333-944445555666");
    const [, init] = withSelectedGoal("http://api/today", { headers: { A: "1" } });
    const headers = new Headers(init?.headers);
    expect(headers.get(GOAL_HEADER)).toBe("6f1c2d6a-1111-4222-8333-944445555666");
    expect(headers.get("A")).toBe("1");

    const [request] = withSelectedGoal(new Request("http://api/review"));
    expect((request as Request).headers.get(GOAL_HEADER)).toBe(
      "6f1c2d6a-1111-4222-8333-944445555666",
    );
  });

  it("sends nothing for no goal or a sample goal id", () => {
    setSelectedGoal("goal-1");
    const [, init] = withSelectedGoal("http://api/today");
    expect(new Headers(init?.headers).has(GOAL_HEADER)).toBe(false);
  });
});

describe("after a full page load", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("sends the goal selected before, without waiting for the goals to load", async () => {
    const stored = new Map<string, string>();
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => stored.get(k) ?? null,
      setItem: (k: string, v: string) => stored.set(k, v),
    });
    const id = "6f1c2d6a-1111-4222-8333-944445555666";
    setSelectedGoal(id);

    vi.resetModules();
    const reloaded = await import("./selected-goal");
    // The goals have not loaded yet, so nothing is selected in memory.
    reloaded.setSelectedGoal(null);
    const [, init] = reloaded.withSelectedGoal("http://api/today");

    expect(new Headers(init?.headers).get(GOAL_HEADER)).toBe(id);
  });
});
