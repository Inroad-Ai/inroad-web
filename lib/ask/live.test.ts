import { describe, expect, it } from "vitest";

import { applyAskEvent, askErrorMessage, emptyLiveAnswer, toAnswer } from "./live";

describe("applyAskEvent", () => {
  it("streams the answer text and keeps it as one text block", () => {
    let a = emptyLiveAnswer();
    a = applyAskEvent(a, { type: "message.delta", text: "Hello " });
    a = applyAskEvent(a, { type: "message.delta", text: "there" });
    expect(a.text).toBe("Hello there");
  });

  it("turns tool.started into a running step and tool.completed into done", () => {
    let a = emptyLiveAnswer();
    a = applyAskEvent(a, {
      type: "tool.started",
      tool: "search_companies",
      label: "Searching our company data",
      args_summary: "fintech",
    });
    expect(a.tools).toEqual([
      {
        tool: "search_companies",
        label: "Searching our company data",
        detail: "fintech",
        state: "running",
      },
    ]);
    a = applyAskEvent(a, {
      type: "tool.completed",
      tool: "search_companies",
      label: "Searching our company data",
      summary: "Found 24 companies",
      sources: 24,
      duration_ms: 5,
    });
    expect(a.tools[0]).toMatchObject({ state: "done", detail: "Found 24 companies" });
  });

  it("marks a failed tool without ending the turn", () => {
    let a = emptyLiveAnswer();
    a = applyAskEvent(a, { type: "tool.started", tool: "x", label: "X", args_summary: "" });
    a = applyAskEvent(a, {
      type: "tool.failed",
      tool: "x",
      label: "X",
      reason: "tool_error",
      duration_ms: 1,
    });
    expect(a.tools[0].state).toBe("failed");
    expect(a.done).toBe(false);
  });

  it("adds item blocks and approval cards", () => {
    let a = emptyLiveAnswer();
    a = applyAskEvent(a, {
      type: "block",
      block: {
        kind: "items",
        items: [{ title: "Acme", sub: "UK", href: "https://acme.example", source: "inroad_data" }],
      },
    });
    a = applyAskEvent(a, {
      type: "approval.required",
      approval_id: "ap1",
      block: {
        kind: "confirm",
        approvalId: "ap1",
        title: "Add the goal",
        detail: "founder",
        action: "create_goal",
      },
    });
    expect(a.blocks.map((b) => b.kind)).toEqual(["items", "confirm"]);
    const items = a.blocks[0];
    expect(items.kind === "items" && items.items[0].source).toBe("public");
  });

  it("marks pages from the live web as public sources", () => {
    const a = applyAskEvent(emptyLiveAnswer(), {
      type: "block",
      block: {
        kind: "items",
        items: [{ title: "Sell with us", sub: "", href: "https://shop.example/", source: "web" }],
      },
    });
    const items = a.blocks[0];
    expect(items.kind === "items" && items.items[0].source).toBe("public");
  });

  it("records the plan a workflow started and ends on terminal events", () => {
    let a = emptyLiveAnswer();
    a = applyAskEvent(a, { type: "turn.started", turn_id: "t1" });
    a = applyAskEvent(a, { type: "workflow.started", plan_id: "p1", summary: "Searching" });
    expect(a.turnId).toBe("t1");
    expect(a.planId).toBe("p1");
    a = applyAskEvent(a, { type: "turn.completed", usage: {} });
    expect(a.done).toBe(true);
    const failed = applyAskEvent(emptyLiveAnswer(), { type: "error", code: "turn_failed" });
    expect(failed).toMatchObject({ done: true, error: "turn_failed" });
  });

  it("ignores unknown events", () => {
    const a = emptyLiveAnswer();
    expect(applyAskEvent(a, { type: "something.new" })).toEqual(a);
  });
});

describe("askGoalId", () => {
  it("sends only real goal ids", async () => {
    const { askGoalId } = await import("./live");
    expect(askGoalId("6f1c2a3b-1d2e-4f5a-8b9c-0d1e2f3a4b5c")).toBe(
      "6f1c2a3b-1d2e-4f5a-8b9c-0d1e2f3a4b5c",
    );
    expect(askGoalId("goal-1")).toBeNull();
    expect(askGoalId(undefined)).toBeNull();
  });
});

describe("askErrorMessage", () => {
  it("tells the person what happened and what to do, per error code", () => {
    expect(askErrorMessage("llm_rate_limited")).toMatch(/usage limit/);
    expect(askErrorMessage("llm_user_key_rejected")).toMatch(/Settings/);
    expect(askErrorMessage("thread_busy")).toMatch(/last message/);
    expect(askErrorMessage("anything_else")).toBe(
      "Something went wrong on our side. Try asking again.",
    );
  });
});

describe("toAnswer planId", () => {
  it("keeps the started plan so the panel can follow it", () => {
    const live = applyAskEvent(emptyLiveAnswer(), {
      type: "workflow.started",
      plan_id: "p-1",
      summary: "x",
    });
    expect(toAnswer(live).planId).toBe("p-1");
  });
});

describe("project block", () => {
  it("keeps a started project so the answer can link to it", () => {
    const a = applyAskEvent(emptyLiveAnswer(), {
      type: "block",
      block: { kind: "project", projectId: "p-1", name: "Find 5 fintech companies" },
    });
    expect(a.blocks).toEqual([
      { kind: "project", projectId: "p-1", name: "Find 5 fintech companies" },
    ]);
  });
});

describe("reach-out events", () => {
  it("keeps a long tool's steps under it as they arrive", () => {
    let a = applyAskEvent(emptyLiveAnswer(), {
      type: "tool.started",
      tool: "research_company",
      label: "Researching the company",
      args_summary: "4impact.vc",
    });
    a = applyAskEvent(a, {
      type: "tool.progress",
      tool: "research_company",
      detail: "Reading their website",
    });
    a = applyAskEvent(a, {
      type: "tool.progress",
      tool: "research_company",
      detail: "People: 3 found",
    });
    expect(a.tools[0].steps).toEqual(["Reading their website", "People: 3 found"]);
    expect(a.tools[0].state).toBe("running");
  });

  it("shows a written message as a draft card", () => {
    const a = applyAskEvent(emptyLiveAnswer(), {
      type: "block",
      block: {
        kind: "draft",
        subject: "Hi",
        body: "Hello Eva",
        personName: "Eva",
        company: "4impact",
      },
    });
    expect(a.blocks).toEqual([
      { kind: "draft", subject: "Hi", body: "Hello Eva", personName: "Eva", company: "4impact" },
    ]);
  });
});
