import { describe, expect, it } from "vitest";

import { fromServer, type ServerProject } from "./live";
import { progressOf } from "./projects";

const server = (over: Partial<ServerProject> = {}): ServerProject => ({
  id: "p-1",
  goal_id: "g-1",
  name: "Find 10 more like Acme",
  request: "Find 10 more like Acme",
  status: "running",
  step: "research",
  note: "Found 4 companies. Researching them.",
  companies: [{ domain: "a.com", name: "A", researched: true, has_contact: true }],
  steps: [
    { id: "find", label: "Find companies", asks: false, state: "done" },
    { id: "research", label: "Research each one", asks: false, state: "running" },
    { id: "review", label: "You review and approve the drafts", asks: true, state: "pending" },
  ],
  created_at: "2026-12-15T10:00:00Z",
  approved_at: null,
  ...over,
});

describe("fromServer", () => {
  it("shows the server's steps and status, not the test-mode timeline", () => {
    const p = fromServer(server(), "job_seeker", "proj-local");
    expect(p).toMatchObject({ id: "p-1", clientId: "proj-local", name: "Find 10 more like Acme" });
    const progress = progressOf(p, Date.now() + 10_000_000);
    expect(progress.status).toBe("running");
    expect(progress.steps.map((s) => s.state)).toEqual(["done", "running", "pending"]);
    expect(progress.steps[2].step.permission).toBe("asks");
  });

  it("maps waiting, paused, done and failed", () => {
    const at = (status: ServerProject["status"]) =>
      progressOf(fromServer(server({ status }), "job_seeker"), 0).status;
    expect([at("waiting"), at("paused"), at("done"), at("failed")]).toEqual([
      "waiting",
      "paused",
      "done",
      "failed",
    ]);
  });
});
