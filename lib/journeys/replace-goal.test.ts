import { describe, expect, it } from "vitest";

import type { GoalCheck } from "./goals";
import { replaceGoal } from "./replace-goal";

const ok: GoalCheck = { ok: true };
const made: GoalCheck = { ok: true, goalId: "new" };
const failed: GoalCheck = { ok: false, reason: "failed", message: "That did not work." };

function steps(answers: { create: GoalCheck; finish?: GoalCheck; reopen?: GoalCheck }) {
  const calls: string[] = [];
  const step = (name: string, answer: GoalCheck) => async () => {
    calls.push(name);
    return answer;
  };
  return {
    calls,
    create: step("create", answers.create),
    finish: step("finish", answers.finish ?? ok),
    reopen: step("reopen", answers.reopen ?? ok),
  };
}

describe("replaceGoal with a free slot", () => {
  it("makes the new goal, then marks the old one done", async () => {
    const run = steps({ create: made });
    expect(await replaceGoal({ hasRoom: true, ...run })).toEqual({
      result: made,
      oldStillOpen: false,
    });
    expect(run.calls).toEqual(["create", "finish"]);
  });

  it("leaves the old goal alone when the new one cannot be made", async () => {
    const run = steps({ create: failed });
    expect((await replaceGoal({ hasRoom: true, ...run })).result).toEqual(failed);
    expect(run.calls).toEqual(["create"]);
  });

  it("says so when the old goal stays open", async () => {
    const run = steps({ create: made, finish: failed });
    expect(await replaceGoal({ hasRoom: true, ...run })).toEqual({
      result: made,
      oldStillOpen: true,
    });
  });
});

describe("replaceGoal with every slot taken", () => {
  it("frees the slot first", async () => {
    const run = steps({ create: made });
    expect((await replaceGoal({ hasRoom: false, ...run })).result).toEqual(made);
    expect(run.calls).toEqual(["finish", "create"]);
  });

  it("brings the old goal back when the new one cannot be made", async () => {
    const run = steps({ create: failed });
    expect((await replaceGoal({ hasRoom: false, ...run })).result).toEqual(failed);
    expect(run.calls).toEqual(["finish", "create", "reopen"]);
  });

  it("makes nothing when the slot cannot be freed", async () => {
    const run = steps({ create: made, finish: failed });
    expect((await replaceGoal({ hasRoom: false, ...run })).result).toEqual(failed);
    expect(run.calls).toEqual(["finish"]);
  });

  it("says where the old goal is when it cannot be brought back", async () => {
    const run = steps({ create: failed, reopen: failed });
    const { result } = await replaceGoal({ hasRoom: false, ...run });
    expect(result).toMatchObject({ ok: false, reason: "failed" });
    expect(!result.ok && result.message).toContain("Reopen it in Settings");
  });
});
