import type { Move } from "./fixtures/explore";

export type SavedKind = "Company" | "Industry" | "Problem" | "Person";

export interface SavedItem {
  id: string;
  kind: SavedKind;
  label: string;
  href: string;
  /** Milliseconds since the epoch. */
  savedAt: number;
}

export interface LastVisited {
  href: string;
  label: string;
}

export const SAVED_KEY = "ex:saved";
export const FOLLOWS_KEY = "ex:follows";
export const LAST_KEY = "ex:last";
/** Moves added by the mock panel; shared so every persona sees the same news. */
export const LIVE_MOVES_KEY = "ex:liveMoves";

export const NO_SAVED: SavedItem[] = [];
export const NO_FOLLOWS: string[] = [];
export const NO_LAST: LastVisited | null = null;
export const NO_MOVES: Move[] = [];

export const DAY_MS = 86_400_000;
