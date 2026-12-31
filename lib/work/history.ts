import type { WorkHistoryItem, WorkItem, WorkStats } from "@/lib/api-client/client";
import { agoText } from "@/lib/data/meet-people-view";

import { workHref, workResult } from "./work";

export const RANGES = [7, 30, 90] as const;
export type WorkRange = (typeof RANGES)[number];
export const WORK_PAGE = 10;

/** What the list of finished work is narrowed to. Kept in the address. */
export interface WorkQuery {
  days: WorkRange;
  q: string;
  kind: WorkItem["kind"] | "";
  outcome: "completed" | "failed" | "";
  /** The first and last day picked on the chart, both included. */
  from: string;
  to: string;
  page: number;
}

export const KIND_WORDS: Record<WorkItem["kind"], string> = {
  job_search: "Job searches",
  company_research: "Company pages",
  contact_search: "Searches for a contact",
  draft: "Messages written",
  customer_search: "Customer searches",
  product_read: "Site readings",
  people_search: "People searches",
};

const isKind = (value: string | null): value is WorkItem["kind"] =>
  value !== null && Object.hasOwn(KIND_WORDS, value);

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const dayOr = (value: string | null) =>
  value && DAY.test(value) && !Number.isNaN(Date.parse(value)) ? value : "";

export function workQueryFrom(params: { get: (key: string) => string | null }): WorkQuery {
  const days = Number(params.get("range")) as WorkRange;
  const kind = params.get("kind");
  const outcome = params.get("result");
  const from = dayOr(params.get("from"));
  const page = Math.floor(Number(params.get("page")));
  return {
    days: RANGES.includes(days) ? days : 30,
    q: (params.get("q") ?? "").slice(0, 100),
    kind: isKind(kind) ? kind : "",
    outcome: outcome === "completed" || outcome === "failed" ? outcome : "",
    from,
    to: from ? dayOr(params.get("to")) || from : "",
    page: page > 1 ? page : 1,
  };
}

/** The address for a query, without what is left as it starts. */
export function workQueryText(query: WorkQuery): string {
  const params = new URLSearchParams();
  if (query.days !== 30) params.set("range", String(query.days));
  if (query.q.trim()) params.set("q", query.q.trim());
  if (query.kind) params.set("kind", query.kind);
  if (query.outcome) params.set("result", query.outcome);
  if (query.from) params.set("from", query.from);
  if (query.to && query.to !== query.from) params.set("to", query.to);
  if (query.page > 1) params.set("page", String(query.page));
  return params.toString();
}

export const isNarrowed = (query: WorkQuery): boolean =>
  Boolean(query.q.trim() || query.kind || query.outcome || query.from);

/** How long something took, in words. */
export function tookText(seconds: number): string {
  if (seconds < 60) return `${Math.max(1, Math.round(seconds))} sec`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  return minutes % 60 ? `${hours} hr ${minutes % 60} min` : `${hours} hr`;
}

export function itemTook(item: WorkItem): string | null {
  if (!item.finished_at) return null;
  const seconds = (Date.parse(item.finished_at) - Date.parse(item.started_at)) / 1000;
  return Number.isFinite(seconds) && seconds >= 0 ? tookText(seconds) : null;
}

const shortDay = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

export const spanText = (from: string, to: string): string =>
  from === to ? shortDay(from) : `${shortDay(from)} to ${shortDay(to)}`;

export interface WorkBar {
  from: string;
  to: string;
  label: string;
  completed: number;
  failed: number;
  found: number;
}

const SPANS = [1, 3, 7, 14];

/** The days as at most `most` bars, joined into spans of a few days when there is no room
 * for a bar a finger can hit. The newest span is always whole. */
export function workBars(days: WorkStats["days"], most: number): WorkBar[] {
  const span = SPANS.find((size) => Math.ceil(days.length / size) <= most) ?? 14;
  const bars: WorkBar[] = [];
  for (let end = days.length; end > 0; end -= span) {
    const part = days.slice(Math.max(0, end - span), end);
    const sum = (key: "completed" | "failed" | "found") =>
      part.reduce((total, day) => total + (day[key] ?? 0), 0);
    const [from, to] = [part[0].day, part[part.length - 1].day];
    bars.unshift({
      from,
      to,
      label: spanText(from, to),
      completed: sum("completed"),
      failed: sum("failed"),
      found: sum("found"),
    });
  }
  return bars;
}

const FOUND_BY_JOURNEY: Record<string, string> = {
  job_seeker: "Jobs found",
  founder: "Customers found",
  meet_people: "People found",
};
const MAIN: WorkItem["kind"][] = ["job_search", "customer_search", "people_search"];

export interface WorkTotals {
  finished: number;
  failed: number;
  found: number;
  /** Null for a goal whose searches count nothing. */
  foundLabel: string | null;
  usual: string | null;
}

export function workTotals(stats: WorkStats, journey: string): WorkTotals {
  return {
    finished: stats.completed,
    failed: stats.failed,
    found: stats.kinds
      .filter((kind) => MAIN.includes(kind.kind))
      .reduce((total, kind) => total + kind.found, 0),
    foundLabel: FOUND_BY_JOURNEY[journey] ?? null,
    usual: stats.typical_seconds == null ? null : tookText(stats.typical_seconds),
  };
}

export interface FoundLink {
  name: string;
  href: string | null;
}

/** The first few a run found, each with its page, and how many more there are. */
export function foundLinks(item: WorkHistoryItem): { shown: FoundLink[]; more: number } {
  const shown = (item.first_found ?? []).map((found) => ({
    name: found.name,
    href: found.person_id
      ? `/contacts/${found.person_id}`
      : found.company_id
        ? `/companies/${found.company_id}`
        : null,
  }));
  return { shown, more: shown.length ? Math.max(0, (item.found ?? 0) - shown.length) : 0 };
}

const OPEN_WORDS: Record<WorkItem["kind"], string> = {
  job_search: "See your jobs",
  company_research: "Open the company",
  contact_search: "Open the company",
  draft: "Open the message",
  customer_search: "See your customers",
  product_read: "See your product",
  people_search: "See your people",
};

/** The one next step for a finished run, or null when there is nothing to see. */
export function openWork(item: WorkItem): { href: string; label: string } | null {
  if (item.status !== "completed" || item.found === 0) return null;
  const href = workHref(item);
  return href ? { href, label: OPEN_WORDS[item.kind] } : null;
}

/** The last main search in a sentence, for when nothing is running. `finished` is newest first. */
export function lastRunText(finished: WorkItem[]): string {
  const last = finished.find((item) => MAIN.includes(item.kind)) ?? finished[0];
  const ago = last && agoText(last.finished_at ?? last.started_at);
  if (!last || !ago) return "Searches show here while they work, with what they find.";
  if (last.status === "failed") return `The last search did not finish, ${ago}.`;
  return `The last one finished ${ago}: ${workResult(last)}.`;
}
