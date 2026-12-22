import { liveProgress, type ServerProject } from "./live";
import type { JourneyKey } from "@/lib/workspace/types";

/** Steps that read or draft run freely. Steps that act for the person ask first. */
export type StepPermission = "free" | "asks";

export interface PlanStep {
  id: string;
  label: string;
  permission: StepPermission;
  /** How long this step takes in test mode. */
  seconds: number;
}

export interface Project {
  id: string;
  name: string;
  sentence: string;
  journey: JourneyKey;
  createdAt: number;
  paused: boolean;
  /** Time spent paused, so progress does not move while paused. */
  pausedTotalMs: number;
  pausedAt: number | null;
  /** Set when the person approved the drafts. */
  reviewedAt: number | null;
  /** Live mode: the project as the server runs it, and the id it had before the server answered. */
  live?: ServerProject;
  clientId?: string;
}

export type StepState = "done" | "running" | "waiting" | "pending";

const PLANS: Record<JourneyKey, PlanStep[]> = {
  job_seeker: [
    { id: "find", label: "Find companies like your best matches", permission: "free", seconds: 5 },
    { id: "research", label: "Research each one", permission: "free", seconds: 6 },
    { id: "people", label: "Find the right person at each", permission: "free", seconds: 6 },
    { id: "draft", label: "Draft a note for each person", permission: "free", seconds: 5 },
    { id: "review", label: "You review and approve the drafts", permission: "asks", seconds: 0 },
  ],
  founder: [
    { id: "find", label: "Find buyers in your segment", permission: "free", seconds: 5 },
    { id: "research", label: "Research each company", permission: "free", seconds: 6 },
    { id: "people", label: "Find the person who buys", permission: "free", seconds: 6 },
    { id: "draft", label: "Draft a first message for each", permission: "free", seconds: 5 },
    { id: "review", label: "You review and approve the drafts", permission: "asks", seconds: 0 },
  ],
  explore: [
    { id: "find", label: "Collect companies in the industry", permission: "free", seconds: 5 },
    { id: "research", label: "Read their news and products", permission: "free", seconds: 6 },
    { id: "write", label: "Write a short primer with sources", permission: "free", seconds: 5 },
    { id: "review", label: "You read it and save what matters", permission: "asks", seconds: 0 },
  ],
  meet_people: [
    { id: "find", label: "Find people who can help", permission: "free", seconds: 5 },
    { id: "match", label: "Check why each one fits", permission: "free", seconds: 5 },
    {
      id: "draft",
      label: "Draft an introduction request for each",
      permission: "free",
      seconds: 5,
    },
    { id: "review", label: "You review and approve the requests", permission: "asks", seconds: 0 },
  ],
  general: [
    { id: "find", label: "Research the web and our data", permission: "free", seconds: 6 },
    { id: "review", label: "You read what was found", permission: "asks", seconds: 0 },
  ],
};

export const planFor = (journey: JourneyKey): PlanStep[] => PLANS[journey];

/** Names a project from the first few words of what the person asked for. */
export function projectName(sentence: string): string {
  const words = sentence
    .trim()
    .replace(/[.?!]+$/, "")
    .split(/\s+/);
  const head = words.slice(0, 7).join(" ");
  return head.charAt(0).toUpperCase() + head.slice(1) + (words.length > 7 ? "..." : "");
}

export function newProject(sentence: string, journey: JourneyKey, now: number): Project {
  return {
    id: `proj-${now.toString(36)}`,
    name: projectName(sentence),
    sentence,
    journey,
    createdAt: now,
    paused: false,
    pausedTotalMs: 0,
    pausedAt: null,
    reviewedAt: null,
  };
}

/** Time the project has actually been running, not counting pauses. */
function activeMs(p: Project, now: number): number {
  const pausedNow = p.pausedAt !== null ? now - p.pausedAt : 0;
  return Math.max(0, now - p.createdAt - p.pausedTotalMs - pausedNow);
}

export interface Progress {
  steps: { step: PlanStep; state: StepState }[];
  /** Waiting for the person, running, paused, done, or (live only) failed. */
  status: "running" | "waiting" | "paused" | "done" | "failed";
}

/** Where a project is at a moment in time. Pure, so the screen can recompute it every second. */
export function progressOf(p: Project, now: number): Progress {
  if (p.live) return liveProgress(p.live);
  const plan = planFor(p.journey);
  let remaining = activeMs(p, now) / 1000;
  const steps = plan.map((step) => {
    if (step.permission === "asks") return { step, state: "pending" as StepState };
    if (remaining >= step.seconds) {
      remaining -= step.seconds;
      return { step, state: "done" as StepState };
    }
    const state: StepState = remaining > 0 || step === plan[0] ? "running" : "pending";
    remaining = -1;
    return { step, state };
  });
  const lastFree = steps.filter((s) => s.step.permission === "free");
  const freeDone = lastFree.every((s) => s.state === "done");
  if (freeDone) {
    const last = steps[steps.length - 1];
    last.state = p.reviewedAt ? "done" : "waiting";
    return { steps, status: p.reviewedAt ? "done" : "waiting" };
  }
  // Only one step shows as running; the rest wait their turn.
  let seen = false;
  for (const s of steps) {
    if (s.state === "running") {
      if (seen) s.state = "pending";
      seen = true;
    }
  }
  return { steps, status: p.paused ? "paused" : "running" };
}

/** The one button the run page shows: a stopped project is retried, not paused. */
export function runAction(
  status: Progress["status"],
  paused: boolean,
): "pause" | "resume" | "retry" | null {
  if (status === "failed") return "retry";
  if (status === "done" || status === "waiting") return null;
  return paused ? "resume" : "pause";
}

export const STATUS_LABEL: Record<Progress["status"], string> = {
  running: "Running",
  waiting: "Waiting for you",
  paused: "Paused",
  done: "Done",
  failed: "Stopped",
};
