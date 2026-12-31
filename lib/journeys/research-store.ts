import { ApiError, fetchGoalResearch, runGoalResearch } from "@/lib/api-client/client";
import type { GoalResearch } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";

import { mergeFindings, researchIsBusy, shownFindings, type SeenFinding } from "./research";

/** Results reach the server one page at a time, so a slow read would hold them back. */
export const POLL_MS = 2_000;
/** Long enough to go from one page to another without losing what just arrived. */
export const SETTLE_MS = 5_000;

export interface ResearchState {
  research: GoalResearch | null;
  items: SeenFinding[];
  failed: boolean;
  /** The next step pressed, while its run goes on. */
  picked: string | null;
  starting: boolean;
  startError: string | null;
  /** When the run pressed here began, for its clock. */
  startedAt: number | null;
  /** A run went on in front of the person, so how it ended is said. */
  watched: boolean;
}

export const NO_RESEARCH: ResearchState = {
  research: null,
  items: [],
  failed: false,
  picked: null,
  starting: false,
  startError: null,
  startedAt: null,
  watched: false,
};

/** One goal's research, shared by every screen that shows it: one read serves them all, and
 * a step pressed on Home is still running on the results page. */
class ResearchStore {
  private state = NO_RESEARCH;
  private listeners = new Set<() => void>();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private settle: ReturnType<typeof setTimeout> | undefined;
  private reading: AbortController | null = null;
  /** A run started and no read has told about it yet. */
  private unread = false;

  constructor(private readonly goalId: string) {}

  get = () => this.state;

  subscribe = (listener: () => void) => {
    clearTimeout(this.settle);
    const first = this.listeners.size === 0;
    this.listeners.add(listener);
    if (first) void this.read();
    return () => {
      this.listeners.delete(listener);
      if (this.listeners.size === 0) this.settle = setTimeout(this.leave, SETTLE_MS);
    };
  };

  /** `suggestion` is the position of a next step; null runs the goal's research again. */
  start = async (suggestion: number | null, label: string | null = null) => {
    if (this.busy()) return;
    this.set({ starting: true, startError: null, picked: label, startedAt: Date.now() });
    try {
      await runGoalResearch(this.goalId, suggestion, await requireAccessToken(), label);
      this.unread = true;
      this.set({ watched: true, items: this.state.items.map((f) => ({ ...f, fresh: false })) });
    } catch (caught) {
      this.set({
        startError:
          caught instanceof ApiError
            ? caught.message
            : "That could not start. Check your connection and try again.",
        picked: null,
        startedAt: null,
      });
    }
    // Reads what runs now, or the next steps as they are now when the one pressed was gone.
    await this.read();
  };

  private set(change: Partial<ResearchState>) {
    this.state = { ...this.state, ...change };
    this.listeners.forEach((listener) => listener());
  }

  private busy() {
    return this.state.starting || researchIsBusy(this.state.research?.plan.status);
  }

  /** Nobody looks any more: stop reading, and call nothing new the next time. */
  private leave = () => {
    this.reading?.abort();
    clearTimeout(this.timer);
    if (this.busy()) return;
    this.set({
      watched: false,
      startError: null,
      items: this.state.items.map((f) => ({ ...f, fresh: false })),
    });
  };

  read = async () => {
    this.reading?.abort();
    clearTimeout(this.timer);
    const controller = new AbortController();
    this.reading = controller;
    const change: Partial<ResearchState> = { failed: false };
    try {
      const next = await fetchGoalResearch(
        this.goalId,
        await requireAccessToken(),
        controller.signal,
      );
      if (controller.signal.aborted) return;
      const before = this.state.research;
      const answered = next.plan.status !== "unavailable";
      // One read that agents did not answer must not empty the list or end the wait.
      if (!before || answered) {
        const watching = before !== null && before.plan.status !== "unavailable";
        change.research = next;
        change.items = mergeFindings(this.state.items, shownFindings(next.findings), watching);
      }
      if (answered) this.unread = false;
    } catch {
      if (controller.signal.aborted) return;
      change.failed = true;
    }
    // What was read before the run started says nothing about it, so only a read that
    // agents answered can say it is over.
    if (!this.unread) change.starting = false;
    const status = (change.research ?? this.state.research)?.plan.status;
    const going = this.unread || researchIsBusy(status);
    if (going) change.watched = true;
    else {
      change.picked = null;
      change.startedAt = null;
    }
    this.set(change);
    if (going && this.listeners.size) this.timer = setTimeout(() => void this.read(), POLL_MS);
  };
}

const stores = new Map<string, ResearchStore>();

export function researchStore(goalId: string): ResearchStore {
  const known = stores.get(goalId);
  if (known) return known;
  const made = new ResearchStore(goalId);
  stores.set(goalId, made);
  return made;
}
