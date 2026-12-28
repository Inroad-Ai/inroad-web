import { applyAskEvent, emptyLiveAnswer, type AskEvent } from "./live";
import type { AskBlock, AskConfirm, AskMessage, AskThread } from "./types";

/** A thread as the server lists it (GET /api/ask/threads). */
export interface ServerThread {
  thread_id: string;
  title: string;
  updated_at: string;
}

export interface HistoryItem {
  role: "user" | "assistant";
  text: string;
  /** Names of the files sent with the message. */
  files?: string[];
  /** The cards the answer showed, as the live events that made them, plus their outcome. */
  cards?: (AskEvent & { decided?: AskConfirm["decided"] })[];
}

function cardBlocks(cards: NonNullable<HistoryItem["cards"]>): AskBlock[] {
  const blocks = cards.reduce(applyAskEvent, emptyLiveAnswer()).blocks;
  const decided = new Map(cards.map((c) => [c.approval_id, c.decided]));
  return blocks.map((b) =>
    b.kind === "confirm" && decided.get(b.confirm.approvalId)
      ? { ...b, confirm: { ...b.confirm, decided: decided.get(b.confirm.approvalId) } }
      : b,
  );
}

/** The browser's threads plus any only the server has (started on another
 * device); those come without messages until opened. Newest first. */
export function mergeThreads(local: AskThread[], server: ServerThread[]): AskThread[] {
  const known = new Set(local.map((t) => t.id));
  const added: AskThread[] = server
    .filter((s) => !known.has(s.thread_id))
    .map((s) => ({
      id: s.thread_id,
      title: s.title.slice(0, 48),
      updatedAt: Date.parse(s.updated_at) || 0,
      messages: [],
    }));
  return [...local, ...added].sort((a, b) => b.updatedAt - a.updatedAt);
}

/** The server's history of a thread as panel messages. */
export function historyMessages(items: HistoryItem[]): AskMessage[] {
  return items.map((item, i) =>
    item.role === "user"
      ? {
          id: `h${i}`,
          role: "user",
          text: item.text,
          files: item.files?.length ? item.files : undefined,
        }
      : {
          id: `h${i}`,
          role: "assistant",
          answer: {
            blocks: [
              ...(item.text ? [{ kind: "text" as const, text: item.text }] : []),
              ...cardBlocks(item.cards ?? []),
            ],
            followUps: [],
          },
        },
  );
}

export type MissionState = "pending" | "running" | "done" | "failed";

export interface PlanMission {
  id: string;
  label: string;
  state: MissionState;
  summary: string | null;
  /** What this agent was asked to do, e.g. "roles: Data Scientist · country: DE". */
  brief: string;
  /** Missions whose results this one works from. */
  after: string[];
}

export interface PlanProgress {
  missions: PlanMission[];
  /** The model that wrote the plan, or "playbook" for the default plan. */
  plannedBy: string | null;
  rationale: string | null;
  /** The plan's final status, once it ended, and what it actually did. */
  finished: string | null;
  summary: string | null;
}

export const emptyPlanProgress = (): PlanProgress => ({
  missions: [],
  plannedBy: null,
  rationale: null,
  finished: null,
  summary: null,
});

type PlanEvent = { type: string } & Record<string, unknown>;

const text = (value: unknown): string => (typeof value === "string" ? value : "");

/** One event from /api/ask/plans/{id}/events applied to the plan's progress. */
export function applyPlanEvent(progress: PlanProgress, event: PlanEvent): PlanProgress {
  if (event.type === "plan.ready") {
    const missions = Array.isArray(event.missions) ? event.missions : [];
    return {
      ...progress,
      plannedBy: text(event.planned_by) || null,
      rationale: text(event.rationale) || null,
      missions: missions.map((raw) => {
        const m = (raw ?? {}) as Record<string, unknown>;
        return {
          id: text(m.id),
          label: text(m.label),
          state: "pending" as const,
          summary: null,
          brief: text(m.brief),
          after: Array.isArray(m.after) ? m.after.map(text) : [],
        };
      }),
    };
  }
  if (event.type === "plan.finished") {
    return {
      ...progress,
      finished: text(event.status) || "completed",
      summary: text(event.summary) || null,
    };
  }
  const id = text(event.mission_id);
  const states: Record<string, MissionState> = {
    "mission.started": "running",
    "mission.completed": "done",
    "mission.failed": "failed",
  };
  const state = states[event.type];
  if (!state || !id) return progress;
  const summary = event.type === "mission.completed" ? text(event.summary) || null : null;
  const known = progress.missions.find((m) => m.id === id);
  const mission: PlanMission = known
    ? { ...known, state, summary: summary ?? known.summary }
    : { id, label: text(event.label), state, summary, brief: "", after: [] };
  return {
    ...progress,
    missions: known
      ? progress.missions.map((m) => (m.id === id ? mission : m))
      : [...progress.missions, mission],
  };
}
