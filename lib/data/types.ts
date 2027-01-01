import type { JobStep } from "@/lib/api-client/client";
import type { Nudge } from "@/lib/types/pipeline";

export type DataState<T> =
  { status: "loading" } | { status: "error"; message: string } | { status: "ready"; data: T };

/** A loaded value that can be fetched again, for a screen that offers Try again. */
export type Reloadable<T> = DataState<T> & { reload: () => void };

/** Where the person's company search stands and why openings were left out. */
/** Where a job search is. */
export type MatchStage = "searching" | "ranking" | "researching" | "done";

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
  /** Wider searches that would have kept something this one left out. */
  widenOptions?: { key: "remote" | "older"; label: string; count: number }[];
  /** The latest scan, when it finished, and how many companies it saved. */
  runId?: string;
  finishedAt?: string | null;
  saved?: number;
  /** The jobs it saved: in the order they came while it runs, best first once it ends. */
  found?: string[];
  /** Those whose company has been read. */
  read?: string[];
  stage?: MatchStage;
  startedAt?: string;
  /** The person ended it. */
  stopped?: boolean;
  /** What inroad-agents did and is doing on a running scan, when it has the scan. */
  steps?: JobStep[];
}
