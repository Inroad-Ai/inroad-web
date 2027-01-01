/** What the People table and the side panel say about a person. */

import type { CommonGround, MeetPerson, NotNow } from "@/lib/api-client/meet-people";

import { callIsOver } from "./conversations";
import { usableEmail } from "./email-rule";
import {
  NO_FILTERS,
  cleanQuote,
  filterPeople,
  hostOf,
  isInTouch,
  isNotRelevant,
  seenOn,
  type MeetFilters,
  type MeetSort,
  type MeetStatus,
} from "./meet-people-view";

export type ReasonKind = CommonGround["kind"];
export type ReasonTone = "teal" | "success" | "neutral";

export const REASONS: Record<ReasonKind, { label: string; tone: ReasonTone }> = {
  same_problem: { label: "Same problem", tone: "teal" },
  you_can_help: { label: "You can help", tone: "success" },
  same_place: { label: "Same place", tone: "neutral" },
  same_school: { label: "Same school", tone: "neutral" },
  same_work: { label: "Same work", tone: "neutral" },
};

export const reasonOf = (person: MeetPerson) => {
  const kind = person.common_ground?.[0]?.kind;
  return kind ? (REASONS[kind] ?? null) : null;
};

/** The reasons found in this list, for the reason filter. */
export function reasonsIn(people: MeetPerson[]): { id: ReasonKind; label: string }[] {
  const kinds = new Set(
    people
      .filter((p) => !isNotRelevant(p))
      .flatMap((p) => (p.common_ground ?? []).map((c) => c.kind)),
  );
  return (Object.keys(REASONS) as ReasonKind[])
    .filter((id) => kinds.has(id))
    .map((id) => ({ id, label: REASONS[id].label }));
}

/** The industries in this list, for the industry filter. */
export function industriesIn(people: MeetPerson[]): string[] {
  const names = people.filter((p) => !isNotRelevant(p)).flatMap((p) => p.industry ?? []);
  return [...new Set(names)].sort((a, b) => a.localeCompare(b));
}

/** With a reason filter on, the row shows that reason, not another one they also share. */
export function withReasonFirst(person: MeetPerson, kind: string): MeetPerson {
  const ground = person.common_ground ?? [];
  if (!kind || !ground.some((c) => c.kind === kind)) return person;
  const matches = ground.filter((c) => c.kind === kind);
  const rest = ground.filter((c) => c.kind !== kind);
  return { ...person, common_ground: [...matches, ...rest] };
}

export const SORTS: { id: MeetSort; label: string }[] = [
  { id: "fit", label: "Best reason first" },
  { id: "open", label: "Open to talk first" },
  { id: "newest", label: "Newest first" },
  { id: "name", label: "Name, A to Z" },
];

/** Set when they said not now: nobody is written to while it is. */
export const notNowOf = (person: MeetPerson): NotNow | null => person.not_now ?? null;

export const firstName = (name: string): string => name.trim().split(/\s+/)[0] ?? name;

export const titleLine = (person: Pick<MeetPerson, "title" | "org">): string =>
  [person.title, person.org].filter(Boolean).join(", ");

export function listSummary(people: MeetPerson[]) {
  return {
    total: people.length,
    open: people.filter((p) => p.open_to_talk).length,
    canHelp: people.filter((p) => p.common_ground?.some((c) => c.kind === "you_can_help")).length,
  };
}

export interface BlockingFilter {
  key: "place" | "industry" | "reason" | "query";
  label: string;
  /** How many people come back without this one filter. */
  back: number;
}

/** When nothing matches: each filter that is on, and what taking it away brings back. */
export function blockingFilters(people: MeetPerson[], filters: MeetFilters): BlockingFilter[] {
  const on: { key: BlockingFilter["key"]; label: string }[] = [];
  if (filters.place) on.push({ key: "place", label: `Only in ${filters.place}` });
  if (filters.industry) on.push({ key: "industry", label: `Only: ${filters.industry}` });
  const reason = REASONS[filters.reason as ReasonKind];
  if (reason) on.push({ key: "reason", label: `Only: ${reason.label.toLowerCase()}` });
  if (filters.query.trim()) on.push({ key: "query", label: `Matching "${filters.query.trim()}"` });
  return on.map((filter) => ({
    ...filter,
    back: filterPeople(people, { ...filters, [filter.key]: "" }).length,
  }));
}

const TABS: MeetStatus[] = ["to_contact", "waiting", "talking", "not_relevant"];

/** The tab, place, industry, reason and order kept in the address. */
export function filtersFromQuery(query: { get: (key: string) => string | null }): MeetFilters {
  const status = query.get("status") as MeetStatus;
  const sort = query.get("sort") as MeetSort;
  return {
    ...NO_FILTERS,
    status: TABS.includes(status) ? status : "all",
    place: query.get("place") ?? "",
    industry: query.get("industry") ?? "",
    reason: query.get("reason") ?? "",
    sort: SORTS.some((s) => s.id === sort) ? sort : "fit",
  };
}

export function queryWithFilters(current: string, filters: MeetFilters): string {
  const query = new URLSearchParams(current);
  const values: [string, string][] = [
    ["status", filters.status === "all" ? "" : filters.status],
    ["place", filters.place],
    ["industry", filters.industry],
    ["reason", filters.reason],
    ["sort", filters.sort === "fit" ? "" : filters.sort],
  ];
  for (const [key, value] of values) {
    if (value) query.set(key, value);
    else query.delete(key);
  }
  return query.toString();
}

export interface Quote {
  text: string;
  url: string;
  host: string;
  date: string | null;
}

/** Their own words from public pages, the open to talk line first, each once. */
export function quotesOf(person: MeetPerson): Quote[] {
  const found: Quote[] = [];
  const add = (text: string | null, url: string, seen?: string | null) => {
    if (!text || found.some((q) => q.text === text)) return;
    found.push({ text, url, host: hostOf(url), date: seenOn(seen) });
  };
  const talk = person.open_to_talk;
  for (const source of person.sources ?? []) {
    add(cleanQuote(source.quote, person.name), source.url, source.seen_at);
  }
  if (talk) add(talk.quote, talk.source_url);
  return found;
}

/** Pages that name them but carry no readable words. */
export const otherPages = (person: MeetPerson): { url: string; host: string }[] => {
  const quoted = new Set(quotesOf(person).map((q) => q.url));
  const seen = new Set<string>();
  return (person.sources ?? []).flatMap(({ url }) => {
    if (quoted.has(url) || seen.has(url)) return [];
    seen.add(url);
    return [{ url, host: hostOf(url) }];
  });
};

export interface MainAction {
  label: string;
  /** The same in a word or two, for a button in a row. */
  short: string;
  href: string;
  icon: "mail" | "cal" | "pen" | "arrow" | "search";
}

/** The one thing to do next with a person. Null when there is nothing to open: with no
 * usable email there is no message, and the email rule says what to do. */
export function mainAction(person: MeetPerson, now = Date.now()): MainAction | null {
  if (isNotRelevant(person)) return null;
  const talk = `/conversations/${person.id}`;
  if (notNowOf(person)) {
    return { label: "Open conversation", short: "Open", href: talk, icon: "arrow" };
  }
  if (person.conversation === "met") {
    return {
      label: "See what is next",
      short: "What is next",
      href: `${talk}/after`,
      icon: "arrow",
    };
  }
  if (person.conversation === "call_booked" && person.meeting) {
    return callIsOver(person.meeting, now)
      ? { label: "Say how it went", short: "How it went", href: `${talk}/after`, icon: "pen" }
      : { label: "Prepare the call", short: "Prepare", href: `${talk}/before`, icon: "cal" };
  }
  if (person.conversation === "answered") {
    return {
      label: `Answer ${firstName(person.name)}`,
      short: "Answer",
      href: talk,
      icon: "pen",
    };
  }
  if (isInTouch(person) || person.conversation === "sent") {
    return { label: "Open conversation", short: "Open", href: talk, icon: "arrow" };
  }
  if (!usableEmail(person)) return null;
  const written = person.has_draft || person.conversation === "written";
  return {
    label: written ? "Read the message" : "Write the first message",
    short: written ? "Read draft" : "Write",
    href: `/messages/new?person=${person.id}`,
    icon: written ? "mail" : "pen",
  };
}

/** The button in a person's row. With no usable email it goes where one is looked up. */
export function rowAction(person: MeetPerson, now = Date.now()): MainAction | null {
  if (isNotRelevant(person)) return null;
  return (
    mainAction(person, now) ?? {
      label: "Find their email",
      short: "Find email",
      href: `/messages/new?person=${person.id}`,
      icon: "search",
    }
  );
}
