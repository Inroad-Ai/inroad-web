import type { Nudge } from "@/lib/types/pipeline";

export type DataState<T> =
  { status: "loading" } | { status: "error"; message: string } | { status: "ready"; data: T };

/** Where the person's company search stands and why openings were left out. */
export interface MatchSummary {
  /** "none": no scan has run yet. */
  state: "none" | "running" | "done" | "failed";
  checked: number | null;
  /** A named opening or company, or a count of openings left out for one reason. */
  leftOut: { name: string | null; count: number | null; why: string }[];
  suggestions: string[];
  nudges: Nudge[];
  notes: string[];
  /** A message written for the user when the scan failed. */
  error?: string;
}
