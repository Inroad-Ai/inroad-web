import { describe, expect, it } from "vitest";

import { applyPlanEvent, emptyPlanProgress, historyMessages, mergeThreads } from "./history";
import type { AskThread } from "./types";

describe("mergeThreads", () => {
  it("adds threads only the server has, keeps local ones, newest first", () => {
    const local: AskThread[] = [
      {
        id: "t-local",
        title: "Local",
        updatedAt: 1_000,
        messages: [{ id: "m", role: "user", text: "hi" }],
      },
    ];
    const merged = mergeThreads(local, [
      { thread_id: "t-local", title: "Local", updated_at: new Date(500).toISOString() },
      { thread_id: "t-phone", title: "From my phone", updated_at: new Date(2_000).toISOString() },
    ]);
    expect(merged.map((t) => t.id)).toEqual(["t-phone", "t-local"]);
    expect(merged[0].messages).toEqual([]);
    expect(merged[1].messages).toHaveLength(1);
  });
});

describe("historyMessages", () => {
  it("turns the server's history into messages the panel shows", () => {
    const messages = historyMessages([
      { role: "user", text: "Find fintech companies" },
      { role: "assistant", text: "Here are three." },
    ]);
    expect(messages[0]).toMatchObject({ role: "user", text: "Find fintech companies" });
    expect(messages[1].answer?.blocks).toEqual([{ kind: "text", text: "Here are three." }]);
  });
});

describe("applyPlanEvent", () => {
  it("follows each mission from start to finish, then the plan's end", () => {
    let p = emptyPlanProgress();
    p = applyPlanEvent(p, {
      type: "mission.started",
      mission_id: "m1",
      label: "Finding open roles",
    });
    p = applyPlanEvent(p, { type: "mission.started", mission_id: "m2", label: "Checking fit" });
    p = applyPlanEvent(p, {
      type: "mission.completed",
      mission_id: "m1",
      label: "Finding open roles",
      summary: "6 open roles found",
    });
    p = applyPlanEvent(p, {
      type: "mission.failed",
      mission_id: "m2",
      label: "Checking fit",
      reason: "x",
    });
    expect(p.missions).toEqual([
      { id: "m1", label: "Finding open roles", state: "done", summary: "6 open roles found" },
      { id: "m2", label: "Checking fit", state: "failed", summary: null },
    ]);
    p = applyPlanEvent(p, { type: "plan.finished", status: "completed" });
    expect(p.finished).toBe("completed");
  });
});
