/** Mirrors app/schemas/pipeline.py. */

import type { components } from "@/lib/api-client/schema";
import type { PipelineStage } from "@/lib/types/company";

type OutreachDraftOut = components["schemas"]["OutreachDraftOut"];

export const PIPELINE_RUN_STATUSES = ["pending", "running", "completed", "failed"] as const;
export type PipelineRunStatus = (typeof PIPELINE_RUN_STATUSES)[number];

export interface PipelineRunOut {
  id: string;
  status: PipelineRunStatus;
  /** A message written for the user, and a code to branch on. */
  error: string | null;
  error_code: string | null;
  created_at: string;
  started_at: string | null;
  finished_at: string | null;
}

export type NudgeAction =
  | "add_where"
  | "add_remote"
  | "open_relocation"
  | "pick_regions"
  | "add_role"
  | "check_history"
  | "add_skills"
  | "add_history"
  | "add_projects";

/** One profile change that would open more up, and the action that makes it. */
export interface Nudge {
  text: string;
  action: NudgeAction;
}

/** GET /api/companies/match/{run_id} and /match/latest. matched_company_ids
 * fills as soon as the matches are saved, while their research is still
 * running; researched_company_ids grows as each one's research lands. Both
 * can stay empty on a completed run that matched nothing, a valid outcome. */
export interface MatchRunResult extends PipelineRunOut {
  matched_company_ids: string[];
  researched_company_ids: string[];
  /** Openings checked, and why the rest were left out, most common first. */
  checked?: number;
  left_out?: { reason: string; count: number }[];
  /** Why the list may be incomplete, e.g. web searches that did not answer. */
  notes?: string[];
  /** What to change on the profile when nothing fit; never a lowered bar. */
  suggestions?: string[];
  /** Wider searches that would have kept something this one left out. */
  widen_options?: { key: "remote" | "older"; label: string; count: number }[];
  /** The same changes, kept even when matches were found. */
  nudges?: Nudge[];
  /** Where the scan is: "searching" | "ranking" | "researching" | "done". */
  stage?: "searching" | "ranking" | "researching" | "done";
  /** /match/latest only: the newest run that saved matches, when the latest has none. */
  last_with_matches?: string | null;
  /** /match/latest only: what inroad-agents did and is doing while it has the run. */
  steps?: { label: string; state: "running" | "done" | "failed"; detail?: string | null }[];
}

/** GET /api/people/{person_id}/outreach/runs/{run_id}. Empty drafts until
 * status is "completed"; a completed run carries both channel rows at the
 * sequence position it drafted. */
export interface OutreachDraftRunResult extends PipelineRunOut {
  sequence_index: number;
  drafts: OutreachDraftOut[];
  /** What the draft job has done so far. */
  steps?: { label: string; state: "running" | "done" | "failed"; detail?: string | null }[];
}

/** One point on the Overview "companies added over time" chart. */
interface WeeklyCompanyCount {
  week_start: string;
  count: number;
}

/** Mirrors app/schemas/company.py OverviewStats, from GET /api/companies/overview. */
export interface OverviewStats {
  total_companies: number;
  by_stage: Record<PipelineStage, number>;
  contacted_window_days: number;
  contacted_within_window: number;
  contacted_within_prior_window: number;
  companies_by_week: WeeklyCompanyCount[];
}
