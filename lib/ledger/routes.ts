import { PIPELINE_KEYS, PIPELINE_PAGES, SHARED_PAGES } from "./types";
import type { PageKey, PipelineKey, ViewState } from "./types";

export const ROOT = "/preview";
export const SETUP_STEPS = ["say", "live", "first"] as const;
export type SetupStep = (typeof SETUP_STEPS)[number];

export function pageHref(pipeline: PipelineKey, page: PageKey, state?: ViewState): string {
  return `${ROOT}/${pipeline}/${page}${state ? `?state=${state}` : ""}`;
}

export function setupHref(step: "start" | SetupStep, state?: string): string {
  return `${ROOT}/${step}${state ? `?state=${state}` : ""}`;
}

export function isPipelineKey(value: string): value is PipelineKey {
  return (PIPELINE_KEYS as readonly string[]).includes(value);
}

export function isPageOf(pipeline: PipelineKey, page: string): page is PageKey {
  return (
    (SHARED_PAGES as readonly string[]).includes(page) ||
    (PIPELINE_PAGES[pipeline] as readonly string[]).includes(page)
  );
}
