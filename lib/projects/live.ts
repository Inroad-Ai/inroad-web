import type { JourneyKey } from "@/lib/workspace/types";

import type { Progress, Project, StepState } from "./projects";

/** A project as inroad-agents runs it (GET /api/projects). */
export interface ServerProject {
  id: string;
  goal_id: string;
  name: string;
  request: string;
  status: "running" | "paused" | "waiting" | "done" | "failed";
  step: string;
  /** What the project is doing or found, in a sentence. */
  note: string | null;
  companies: {
    domain: string;
    name?: string | null;
    fit_score?: number | null;
    researched?: boolean;
    has_contact?: boolean;
    drafted?: boolean;
  }[];
  steps: { id: string; label: string; asks: boolean; state: string }[];
  created_at: string;
  approved_at: string | null;
}

const STEP_STATE: Record<string, StepState> = {
  done: "done",
  running: "running",
  waiting: "waiting",
};

/** A server project in the shape the Projects screens use. `clientId` is the
 * id the screen gave it before the server answered, so links made then still work. */
export function fromServer(sp: ServerProject, journey: JourneyKey, clientId?: string): Project {
  return {
    id: sp.id,
    clientId,
    name: sp.name,
    sentence: sp.request,
    journey,
    createdAt: Date.parse(sp.created_at) || 0,
    paused: sp.status === "paused",
    pausedTotalMs: 0,
    pausedAt: null,
    reviewedAt: sp.approved_at ? Date.parse(sp.approved_at) : null,
    live: sp,
  };
}

export function liveProgress(sp: ServerProject): Progress {
  return {
    steps: sp.steps.map((s) => ({
      step: { id: s.id, label: s.label, permission: s.asks ? "asks" : "free", seconds: 0 },
      state: STEP_STATE[s.state] ?? "pending",
    })),
    status: sp.status === "running" ? "running" : sp.status,
  };
}
