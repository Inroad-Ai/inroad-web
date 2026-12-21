/** When the profile-strength banner shows. It pushes without nagging: a
 * profile that cannot search yet is shown on every page until dismissed for a
 * day; a weaker-than-strong one at most twice a day, and three days after a
 * dismissal. A strong profile never sees it. */

export type ReadinessLevel = "not_ready" | "basic" | "good" | "strong";

export interface NudgeMemory {
  shownAt?: number;
  dismissedAt?: number;
}

const HOUR = 60 * 60 * 1000;
export const SHOW_GAP = 12 * HOUR;
export const DISMISS_GAP_NOT_READY = 24 * HOUR;
export const DISMISS_GAP = 72 * HOUR;

export function shouldShowNudge(level: ReadinessLevel, memory: NudgeMemory, now: number): boolean {
  if (level === "strong") return false;
  const notReady = level === "not_ready";
  const dismissGap = notReady ? DISMISS_GAP_NOT_READY : DISMISS_GAP;
  if (memory.dismissedAt && now - memory.dismissedAt < dismissGap) return false;
  if (notReady) return true;
  return !memory.shownAt || now - memory.shownAt >= SHOW_GAP;
}

const KEY = "inroad:readiness-nudge:";

function store(): Storage | null {
  try {
    return typeof window === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

export function readNudgeMemory(goalId: string): NudgeMemory {
  try {
    const raw = store()?.getItem(KEY + goalId);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? (parsed as NudgeMemory) : {};
  } catch {
    return {};
  }
}

export function writeNudgeMemory(goalId: string, memory: NudgeMemory): void {
  try {
    store()?.setItem(KEY + goalId, JSON.stringify(memory));
  } catch {
    // Storage blocked: the banner just shows again next time.
  }
}
