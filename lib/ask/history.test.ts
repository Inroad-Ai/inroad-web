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

describe("historyMessages with cards", () => {
  it("shows the draft and approval cards an answer showed, with their outcome", () => {
    const [, answer] = historyMessages([
      { role: "user", text: "Reach out at MOZN" },
      {
        role: "assistant",
        text: "Here is a draft.",
        cards: [
          {
            type: "block",
            block: { kind: "draft", subject: "Hi", body: "Hello Ahmed", personName: "Ahmed" },
          },
          {
            type: "approval.required",
            approval_id: "a1",
            block: { title: "Keep it", detail: "In Review", action: "save_draft" },
            decided: "approve",
          },
          {
            type: "approval.required",
            approval_id: "a2",
            block: { title: "Keep it", detail: "In Review", action: "save_draft" },
            decided: "expired",
          },
        ],
      },
    ]);
    const blocks = answer.answer?.blocks ?? [];
    expect(blocks.map((b) => b.kind)).toEqual(["text", "draft", "confirm", "confirm"]);
    const decided = blocks.flatMap((b) => (b.kind === "confirm" ? [b.confirm.decided] : []));
    expect(decided).toEqual(["approve", "expired"]);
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
    expect(p.missions).toMatchObject([
      { id: "m1", label: "Finding open roles", state: "done", summary: "6 open roles found" },
      { id: "m2", label: "Checking fit", state: "failed", summary: null },
    ]);
    p = applyPlanEvent(p, { type: "plan.finished", status: "completed" });
    expect(p.finished).toBe("completed");
  });
});

describe("applyPlanEvent with the plan up front", () => {
  it("shows every mission before it runs, who planned it, and what each works from", () => {
    let p = emptyPlanProgress();
    p = applyPlanEvent(p, {
      type: "plan.ready",
      planned_by: "gemini:gemini-3.5-flash",
      rationale: "Roles in Berlin, then healthcare companies",
      missions: [
        {
          id: "m1",
          agent: "role_scout",
          label: "Finding open roles",
          brief: "roles: Data Scientist",
          after: [],
        },
        { id: "m2", agent: "fit_judge", label: "Checking fit", brief: "", after: ["m1"] },
      ],
    });
    expect(p.plannedBy).toBe("gemini:gemini-3.5-flash");
    expect(p.missions.map((m) => [m.id, m.state, m.after])).toEqual([
      ["m1", "pending", []],
      ["m2", "pending", ["m1"]],
    ]);
    p = applyPlanEvent(p, {
      type: "mission.started",
      mission_id: "m1",
      label: "Finding open roles",
    });
    expect(p.missions[0]).toMatchObject({ state: "running", brief: "roles: Data Scientist" });
    p = applyPlanEvent(p, {
      type: "plan.finished",
      status: "completed",
      summary: "Saved 3 companies",
    });
    expect(p.summary).toBe("Saved 3 companies");
  });
});
