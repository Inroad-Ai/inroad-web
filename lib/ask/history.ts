import type { AskMessage, AskThread } from "./types";

/** A thread as the server lists it (GET /api/ask/threads). */
export interface ServerThread {
  thread_id: string;
  title: string;
  updated_at: string;
}

export interface HistoryItem {
  role: "user" | "assistant";
  text: string;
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
      ? { id: `h${i}`, role: "user", text: item.text }
      : {
          id: `h${i}`,
          role: "assistant",
          answer: { blocks: [{ kind: "text", text: item.text }], followUps: [] },
        },
  );
}

export type MissionState = "running" | "done" | "failed";

export interface PlanProgress {
  missions: { id: string; label: string; state: MissionState; summary: string | null }[];
  /** The plan's final status, once it ended. */
  finished: string | null;
}

export const emptyPlanProgress = (): PlanProgress => ({ missions: [], finished: null });

type PlanEvent = { type: string } & Record<string, unknown>;

const text = (value: unknown): string => (typeof value === "string" ? value : "");

/** One event from /api/ask/plans/{id}/events applied to the plan's progress. */
export function applyPlanEvent(progress: PlanProgress, event: PlanEvent): PlanProgress {
  const id = text(event.mission_id);
  const put = (state: MissionState, summary: string | null) => {
    const mission = { id, label: text(event.label), state, summary };
    const has = progress.missions.some((m) => m.id === id);
    return {
      ...progress,
      missions: has
        ? progress.missions.map((m) => (m.id === id ? mission : m))
        : [...progress.missions, mission],
    };
  };
  switch (event.type) {
    case "mission.started":
      return put("running", null);
    case "mission.completed":
      return put("done", text(event.summary) || null);
    case "mission.failed":
      return put("failed", null);
    case "plan.finished":
      return { ...progress, finished: text(event.status) || "completed" };
    default:
      return progress;
  }
}
