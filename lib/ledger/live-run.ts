import { z } from "zod";

import { FOUND_AT, LIVE_SCRIPT, RUN_LENGTH, SECOND_PART_AT } from "./live-script";
import { perPipeline } from "./per-pipeline";
import { clockIn, myClock } from "./rules-clock";
import { shownClock } from "./shown-time";
import type { Helper, PipelineData, PipelineKey } from "./types";
import { changeWork, log } from "./work";

const runSchema = z.object({
  status: z.enum(["running", "paused", "stopped", "done"]),
  /** Clock time of the start, "08:10". */
  startedAt: z.string(),
  /** The moment of the start, when the person started it. */
  began: z.number().optional(),
  /** Seconds done when the clock was last started, and that moment. Zero means not started here yet. */
  base: z.number(),
  since: z.number(),
  orders: z.array(z.string()),
});
export type LiveRun = z.infer<typeof runSchema>;

export const FIRST_SECONDS = 54;

export const liveRuns = perPipeline<LiveRun>("live", runSchema, () => ({
  status: "running",
  startedAt: "08:10",
  base: FIRST_SECONDS,
  since: 0,
  orders: [],
}));

/** When the run started, in the time of the chosen city. */
export const startShown = ({ startedAt, began }: LiveRun, city: string): string =>
  began ? clockIn(city, new Date(began)) : shownClock(startedAt, city);

export function secondsDone(run: LiveRun, now: number): number {
  if (run.status !== "running" || run.since === 0) return run.base;
  return Math.min(RUN_LENGTH, run.base + Math.max(0, now - run.since) / 1000);
}

export const wakeRun = (pipeline: PipelineKey, now: number) =>
  liveRuns.change(pipeline, (run) =>
    run.status === "running" && run.since === 0 ? { ...run, since: now } : run,
  );

export const holdRun = (pipeline: PipelineKey, status: "paused" | "stopped", now: number) =>
  liveRuns.change(pipeline, (run) => ({ ...run, status, base: secondsDone(run, now), since: 0 }));

export const goOn = (pipeline: PipelineKey, now: number) =>
  liveRuns.change(pipeline, (run) => ({ ...run, status: "running", since: now }));

export function startRun(pipeline: PipelineKey, now: Date): void {
  const startedAt = myClock(now);
  liveRuns.change(pipeline, (run) => ({
    ...run,
    status: "running",
    startedAt,
    began: now.getTime(),
    base: 0,
    since: now.getTime(),
  }));
}

/** Ends the run once and writes it down in History. */
export function finishRun(pipeline: PipelineKey, found: number, waiting = 0): void {
  if (liveRuns.of(pipeline).get().status !== "running") return;
  liveRuns.change(pipeline, (run) => ({ ...run, status: "done", base: RUN_LENGTH, since: 0 }));
  const detail = waiting ? `${found} fit, ${waiting} for the next run` : `${found} fit`;
  changeWork(pipeline, (work) => log(work, LIVE_SCRIPT[pipeline].read, detail, "Finder"));
}

export const setOrders = (pipeline: PipelineKey, orders: string[]) =>
  liveRuns.change(pipeline, (run) => ({ ...run, orders }));

export interface HelperView {
  name: string;
  does: string;
  spans: { start: number; length: number; on: boolean }[];
  working: boolean;
  text: string;
}

/** What every helper has done by this second, and what it does now. */
export function helpersAt(pipeline: PipelineKey, helpers: Helper[], seconds: number): HelperView[] {
  const script = LIVE_SCRIPT[pipeline];
  return helpers.map((helper, index) => {
    const spans = [
      ...helper.spans.map((span) => ({ ...span, now: helper.now })),
      ...(script.later[index] ?? []),
    ];
    const active = spans.find(
      (span) => seconds >= span.start && seconds <= span.start + span.length,
    );
    const coming = spans.some((span) => span.start > seconds);
    const waits = helper.now.startsWith("Waits") || helper.now.startsWith("Starts");
    return {
      name: helper.name,
      does: helper.does,
      spans: spans
        .filter((span) => span.start < seconds)
        .map((span) => ({
          start: span.start,
          length: Math.min(span.length, seconds - span.start),
          on: span === active,
        })),
      working: active !== undefined,
      text: active
        ? active.now
        : coming
          ? waits || seconds < SECOND_PART_AT
            ? helper.now
            : "Waits for the next page"
          : (script.finished[index] ?? "Done"),
    };
  });
}

/** Seconds the drawing covers, so that the line for now stays inside it. */
export const axisLength = (seconds: number) => Math.max(60, seconds / 0.9);

export function clockAt(startedAt: string, seconds: number): string {
  const [hours = 0, minutes = 0] = startedAt.split(":").map(Number);
  const total = hours * 3600 + minutes * 60 + Math.round(seconds);
  return [Math.floor(total / 3600) % 24, Math.floor(total / 60) % 60, total % 60]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

export function lengthText(seconds: number): string {
  const whole = Math.floor(seconds);
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  const parts = [
    minutes ? `${minutes} ${minutes === 1 ? "minute" : "minutes"}` : "",
    rest || !minutes ? `${rest} ${rest === 1 ? "second" : "seconds"}` : "",
  ];
  return parts.filter(Boolean).join(" ");
}

const LEAVE_OUT = /^(?:please\s+)?(?:skip|leave out|no|without|not|ignore)\s+(.+)$/i;
const SMALL = new Set(["the", "any", "all", "people", "companies", "jobs", "in", "from", "with"]);

/** Words an order asks to leave out: "Skip hotels" gives "hotel". */
export function wordsToSkip(order: string): string[] {
  const asked = LEAVE_OUT.exec(order.trim())?.[1];
  if (!asked) return [];
  return asked
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((word) => word.length > 2 && !SMALL.has(word))
    .map((word) => word.replace(/ies$/, "y").replace(/s$/, ""));
}

export interface FoundView {
  name: string;
  why: string;
  fit: string;
  index: number;
  /** The order that leaves this one out. */
  skippedBy: string;
}

/** What has been found by this second, with the person's orders already followed. */
export function foundAt(
  pipeline: PipelineKey,
  found: PipelineData["live"]["found"],
  seconds: number,
  orders: string[],
): FoundView[] {
  const last = LIVE_SCRIPT[pipeline].last;
  return found.flatMap((entry, index) => {
    const at = FOUND_AT[index];
    if (!at || seconds < at.name) return [];
    const why = entry.why || last.why;
    const fit = entry.fit || last.fit;
    const text = `${entry.name} ${why}`.toLowerCase();
    return [
      {
        name: entry.name,
        index: entry.index,
        why: seconds >= at.why ? why : "",
        fit: seconds >= at.fit ? fit : "",
        skippedBy:
          orders.find((order) => wordsToSkip(order).some((word) => text.includes(word))) ?? "",
      },
    ];
  });
}
