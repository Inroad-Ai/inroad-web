import { describe, expect, it } from "vitest";

import { setupEvents, setupMark } from "./setup-events";

const first = { userId: "user-1", goalId: "goal-1", knownGoalIds: [], counted: null };

describe("setupEvents", () => {
  it("counts the pipeline and the setup the first time", () => {
    expect(setupEvents(first)).toEqual(["goal_created", "onboarding_completed"]);
  });

  it("counts nothing when the same setup is sent again", () => {
    expect(setupEvents({ ...first, counted: setupMark("user-1", "goal-1") })).toEqual([]);
  });

  it("counts nothing for a pipeline the person already had", () => {
    expect(setupEvents({ ...first, knownGoalIds: ["goal-1"] })).toEqual([]);
  });

  it("counts only the pipeline when another tab already finished setup", () => {
    expect(setupEvents({ ...first, goalId: "goal-2", counted: "user-1:goal-1" })).toEqual([
      "goal_created",
    ]);
  });

  it("counts a different person on the same browser", () => {
    expect(setupEvents({ ...first, counted: "user-2:goal-1" })).toHaveLength(2);
  });
});
