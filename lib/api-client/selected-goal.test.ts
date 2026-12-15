import { afterEach, describe, expect, it } from "vitest";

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
