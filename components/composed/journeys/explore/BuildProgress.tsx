"use client";

import { ProgressBar } from "@/components/ui/ProgressBar";
import { Spinner } from "@/components/ui/Spinner";
import { Ic } from "@/components/ui/kit";
import type { IndustryProgress } from "@/lib/data/explore";

import { GoalFrame } from "./GoalFrame";

// `secs` are typical durations measured on live builds. They weight the
// overall bar and the "about N min left" estimate; no count is shown.
const STEPS = [
  { title: "Finding companies on the web", secs: 40 },
  { title: "Reading each company's website", secs: 130 },
  { title: "Checking which ones belong", secs: 15 },
  { title: "Gathering news, people and problems", secs: 35 },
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
const n = (v: number | null | undefined) => v ?? 0;

function shareOf(at: number, p: IndustryProgress): number {
  if (at === 0 && p.searches_total) return n(p.searches_done) / p.searches_total;
  if (at === 1 && p.sites_total) return n(p.sites_read) / p.sites_total;
  return 0.5;
}

/** The goal band while its industry is being built: where it is, and how long is left. */
export function BuildProgress({
  name,
  progress,
  eyebrow = "Your goal",
}: {
  name: string;
  progress?: IndustryProgress | null;
  eyebrow?: string;
}) {
  const at = progress ? (STEP_OF[progress.step] ?? 0) : -1;
  const share = progress ? Math.min(1, shareOf(at, progress)) : 0;
  const done =
    at < 0 ? 0 : STEPS.slice(0, at).reduce((sum, s) => sum + s.secs, 0) + STEPS[at].secs * share;
  const minutes = Math.max(1, Math.ceil((TOTAL - done) / 60));

  return (
    <GoalFrame
      tone="amber"
      eyebrow={eyebrow}
      title={`Preparing ${name}`}
      sub="Inroad is finding its companies and reading their websites. It opens here on its own when it is ready; you can keep using Inroad."
    >
      <div role="status" aria-live="polite" className="mt-5">
        <div className="flex items-center justify-between gap-3 text-xs text-ink-muted">
          <span>{at < 0 ? "Starting" : `${Math.round((done / TOTAL) * 100)}% done`}</span>
          <span className="flex items-center gap-1.5">
            <Ic n="clock" size="s" />
            About {minutes} min left
          </span>
        </div>
        <ProgressBar
          value={done / TOTAL}
          tone="amber"
          thick
          className="mt-2"
          label={`Preparing ${name}`}
        />

        <ol className="mt-5 grid gap-3 sm:grid-cols-2">
          {STEPS.map((s, i) => {
            const past = i < at;
            const now = i === at;
            return (
              <li key={s.title} className="flex items-center gap-2.5 text-sm">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                  {past ? (
                    <span className="text-success">
                      <Ic n="check" size="s" />
                    </span>
                  ) : now ? (
                    <Spinner label="In progress" />
                  ) : (
                    <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-line-strong" />
                  )}
                </span>
                <span
                  className={
                    now ? "font-sans-semibold text-ink" : past ? "text-ink" : "text-ink-muted"
                  }
                >
                  {s.title}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </GoalFrame>
  );
}
