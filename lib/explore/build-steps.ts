import type { IndustryProgress } from "@/lib/data/explore";

/** `secs` are typical durations measured on live builds, for the time that is left. */
const STEPS = [
  { label: "Finding companies on the web", secs: 40 },
  { label: "Reading each company's website", secs: 130 },
  { label: "Checking which ones belong", secs: 15 },
  { label: "Gathering news, people and problems", secs: 35 },
];

const STEP_OF: Record<string, number> = {
  search: 0,
  collect: 1,
  sort: 2,
  count: 3,
  moving: 3,
  people: 3,
  problems: 3,
  primer: 3,
  publish: 3,
  copy: 3,
};

const TOTAL = STEPS.reduce((sum, s) => sum + s.secs, 0);

export interface BuildSteps {
  steps: { label: string; detail?: string; state: "done" | "running" | "pending" }[];
  minutesLeft: number;
}

/** Where the build of an industry is. `progress` is missing until it has begun. */
export function buildSteps(progress: IndustryProgress | null | undefined): BuildSteps {
  const at = progress ? (STEP_OF[progress.step] ?? 0) : 0;
  const [done, all, what] =
    at === 0
      ? [progress?.searches_done, progress?.searches_total, "searches"]
      : at === 1
        ? [progress?.sites_read, progress?.sites_total, "websites read"]
        : [null, null, ""];
  const share = !progress ? 0 : all ? Math.min(1, (done ?? 0) / all) : 0.5;
  const spent = STEPS.slice(0, at).reduce((sum, s) => sum + s.secs, 0) + STEPS[at].secs * share;
  return {
    steps: STEPS.map(({ label }, i) => ({
      label,
      detail: i === at && all ? `${done ?? 0} of ${all} ${what}` : undefined,
      state: i < at ? "done" : i === at ? "running" : "pending",
    })),
    minutesLeft: Math.max(1, Math.ceil((TOTAL - spent) / 60)),
  };
}
