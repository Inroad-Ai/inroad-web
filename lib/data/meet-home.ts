/** What the Meet people home says, worked out from the people and the latest search. Pure. */

import type { MeetPeopleRun, MeetPerson, Promised } from "@/lib/api-client/meet-people";

import { callIsOver, callTime } from "./conversations";
import { usableEmail } from "./email-rule";
import { agoText, isInTouch, isNotRelevant, sortPeople } from "./meet-people-view";
import { firstName, mainAction, notNowOf, titleLine } from "./meet-list";

export interface Stage {
  label: string;
  value: number;
}

const SENT = ["sent", "answered", "call_booked", "met"];
const ANSWERED = ["answered", "call_booked", "met"];

/** The narrowing band. The first number is what the latest search read, named for what
 * it counted, and is left out when the search did not say. */
export function funnelOf(
  people: MeetPerson[],
  run: MeetPeopleRun | null,
  /** While a search runs: how many it shows now. They are not all checked yet. */
  found: number | null = null,
): Stage[] {
  const kept = people.filter((p) => !isNotRelevant(p));
  const at = (states: string[]) => kept.filter((p) => states.includes(p.conversation)).length;
  const pages = run?.counts?.pages_read ?? 0;
  const searched = run?.counts?.searched ?? 0;
  const read: Stage[] =
    pages || found !== null
      ? [{ label: "Pages read", value: pages }]
      : searched
        ? [{ label: "Searched", value: searched }]
        : [];
  return [
    ...read,
    ...(found !== null ? [{ label: "Found now", value: found }] : []),
    { label: "Worth meeting", value: kept.length },
    {
      label: "Written",
      value: kept.filter((p) => p.has_draft || p.conversation !== "none").length,
    },
    { label: "Sent", value: at(SENT) },
    { label: "Answered", value: at(ANSWERED) },
    { label: "Met", value: at(["met"]) },
  ];
}

/** The outline of the narrowing band: thickness follows the square root of each number,
 * so a large first number does not flatten the rest. */
export function riverPath(values: number[], width = 1140, height = 92): string {
  if (!values.length) return "";
  const most = Math.sqrt(Math.max(1, ...values));
  const thick = (value: number) => 12 + ((height - 22) * Math.sqrt(value)) / most;
  const step = width / values.length;
  const points: [number, number][] = [
    [0, thick(values[0] ?? 0)],
    ...values.map((v, i): [number, number] => [step * (i + 0.5), thick(v)]),
    [width, thick(values[values.length - 1] ?? 0) * 0.9],
  ];
  const mid = height / 2;
  const n = (value: number) => Math.round(value * 10) / 10;
  const curve = (from: [number, number], to: [number, number], side: 1 | -1) => {
    const half = n((from[0] + to[0]) / 2);
    const a = n(mid + (side * from[1]) / 2);
    const b = n(mid + (side * to[1]) / 2);
    return `C${half} ${a} ${half} ${b} ${n(to[0])} ${b}`;
  };
  const first = points[0]!;
  const last = points[points.length - 1]!;
  let top = `M0 ${n(mid - first[1] / 2)}`;
  for (let i = 1; i < points.length; i++) top += curve(points[i - 1]!, points[i]!, -1);
  let bottom = `L${width} ${n(mid + last[1] / 2)}`;
  for (let i = points.length - 2; i >= 0; i--) bottom += curve(points[i + 1]!, points[i]!, 1);
  return `${top}${bottom}Z`;
}

export type NeedKind =
  | "answered"
  | "late"
  | "call_over"
  | "call_soon"
  | "ask_again"
  | "owed"
  | "call"
  | "draft"
  | "to_write"
  | "found";

export interface Need {
  kind: NeedKind;
  person: MeetPerson;
  title: string;
  detail: string;
  button: string;
  href: string;
}

const DAY = 86_400_000;
const SOON = 2 * DAY;

const owedBy = (person: MeetPerson): Promised[] =>
  (person.meeting?.promises ?? []).filter((p) => !p.done && p.by !== "them");

const dayOf = (now: number): string => new Date(now).toLocaleDateString("en-CA");

/** A promise past its day. */
const lateBy = (person: MeetPerson, now: number): Promised | undefined =>
  owedBy(person).find((p) => p.due && p.due.slice(0, 10) < dayOf(now));

/** The month to ask again has come. */
const askAgain = (person: MeetPerson, now: number): boolean => {
  const on = notNowOf(person)?.ask_again_on;
  return Boolean(on) && on!.slice(0, 10) <= dayOf(now);
};

/** Said not now, and it is not yet time to ask again. */
const resting = (person: MeetPerson, now: number): boolean =>
  Boolean(notNowOf(person)) && !askAgain(person, now);

const starts = (person: MeetPerson): number => Date.parse(person.meeting?.starts_at ?? "") || 0;

const why = (person: MeetPerson): string =>
  person.common_ground?.[0]?.text || person.why || titleLine(person);

/** Everything that waits for the person, most urgent first, one entry for each person. */
export function needsOf(people: MeetPerson[], now = Date.now()): Need[] {
  const kept = sortPeople(
    people.filter((p) => !isNotRelevant(p)),
    "fit",
  );
  const needs: Need[] = [];
  const add = (
    kind: NeedKind,
    person: MeetPerson,
    title: string,
    detail: string,
    button?: string,
    href?: string,
  ) => {
    if (needs.some((need) => need.person.id === person.id)) return;
    const action = mainAction(person, now);
    needs.push({
      kind,
      person,
      title,
      detail,
      button: button ?? action?.label ?? "Open their page",
      href: href ?? action?.href ?? `/contacts/${person.id}`,
    });
  };
  const planned = kept
    .filter((p) => p.conversation === "call_booked" && p.meeting)
    .sort((a, b) => starts(a) - starts(b));

  for (const p of kept.filter((p) => p.conversation === "answered" && !notNowOf(p))) {
    add("answered", p, `${firstName(p.name)} answered`, why(p));
  }
  for (const p of kept) {
    const late = lateBy(p, now);
    if (late) {
      add(
        "late",
        p,
        `Your promise to ${firstName(p.name)} is late`,
        late.text,
        "Open",
        `/conversations/${p.id}/after`,
      );
    }
  }
  for (const p of planned.filter((p) => callIsOver(p.meeting!, now))) {
    add(
      "call_over",
      p,
      `How did your call with ${firstName(p.name)} go?`,
      callTime(p.meeting!.starts_at),
    );
  }
  for (const p of planned.filter((p) => !callIsOver(p.meeting!, now) && starts(p) - now <= SOON)) {
    add(
      "call_soon",
      p,
      `Your call with ${firstName(p.name)} is coming up`,
      callTime(p.meeting!.starts_at),
    );
  }
  for (const p of kept.filter((p) => askAgain(p, now))) {
    add(
      "ask_again",
      p,
      `Time to ask ${firstName(p.name)} again`,
      "They said not now, and the month you chose has come.",
      "Open conversation",
      `/conversations/${p.id}`,
    );
  }
  for (const p of kept) {
    const owed = owedBy(p)[0];
    if (owed) {
      add(
        "owed",
        p,
        `You owe ${firstName(p.name)} something`,
        owed.text,
        "Open",
        `/conversations/${p.id}/after`,
      );
    }
  }
  for (const p of planned) {
    add("call", p, `Your call with ${firstName(p.name)} is booked`, callTime(p.meeting!.starts_at));
  }
  for (const p of kept) {
    const fresh = ["none", "written"].includes(p.conversation) && !isInTouch(p) && !notNowOf(p);
    if (fresh && usableEmail(p)) {
      if (p.has_draft || p.conversation === "written") {
        add("draft", p, `Message to ${p.name}`, why(p));
      }
    }
  }
  return needs;
}

/** The one thing for the large card: what needs her most, else the best person to write to,
 * else the best person found. */
export function homeLead(people: MeetPerson[], now = Date.now()): Need | null {
  const urgent = needsOf(people, now)[0];
  if (urgent) return urgent;
  const open = sortPeople(
    people.filter(
      (p) => !isNotRelevant(p) && !resting(p, now) && !isInTouch(p) && p.conversation === "none",
    ),
    "fit",
  );
  // Prefer someone with a real reason; a thin pick is never shown as Best match.
  const withReason = open.filter((p) => (p.common_ground?.length ?? 0) > 0);
  const writable = withReason.find(usableEmail) ?? open.find(usableEmail);
  const person = writable ?? withReason[0] ?? open[0];
  if (!person) return null;
  const first = firstName(person.name);
  return {
    kind: writable ? "to_write" : "found",
    person,
    title: writable ? `Write to ${first}` : `${first} is worth meeting`,
    detail: why(person),
    button: writable ? "Write the first message" : "Open their page",
    href: writable ? `/messages/new?person=${person.id}` : `/contacts/${person.id}`,
  };
}

const CLAUSE: Partial<Record<NeedKind, (name: string) => string>> = {
  answered: (name) => `${name} answered`,
  late: (name) => `your promise to ${name} is late`,
  ask_again: (name) => `it is time to ask ${name} again`,
  call_over: (name) => `your call with ${name} needs a note`,
  call_soon: (name) => `your call with ${name} is coming up`,
  owed: (name) => `you owe ${name} something`,
  call: (name) => `your call with ${name} is booked`,
};

/** The one true line under the greeting. */
export function homeLine(people: MeetPerson[], now = Date.now()): string {
  const needs = needsOf(people, now);
  const clauses = needs
    .flatMap((n) => CLAUSE[n.kind]?.(firstName(n.person.name)) ?? [])
    .slice(0, 2);
  if (clauses.length) {
    const line = clauses.join(", and ");
    return `${line.charAt(0).toUpperCase()}${line.slice(1)}.`;
  }
  const drafts = needs.filter((n) => n.kind === "draft").length;
  if (drafts) return `${drafts === 1 ? "1 message is" : `${drafts} messages are`} ready to read.`;
  const total = people.filter((p) => !isNotRelevant(p)).length;
  if (!total) return "Nobody to show yet.";
  return `Nobody needs you today. ${total === 1 ? "1 person" : `${total} people`} worth meeting.`;
}

export interface WeekRow {
  key: string;
  day: string;
  text: string;
  href: string;
  today: boolean;
}

const WEEK = 7 * DAY;

/** Things that wait on her now and have no time of their own. */
const DUE_NOW: Partial<Record<NeedKind, (name: string) => string>> = {
  answered: (name) => `Answer ${name}`,
  call_over: (name) => `Say how it went with ${name}`,
  ask_again: (name) => `Ask ${name} again`,
};

const dayLabel = (at: Date): string =>
  `${at.toLocaleDateString("en-GB", { weekday: "short" })} ${at.getDate()}`;

/** Today's things first, then the calls and promises of the next seven days, then what
 * she owes with no day set. */
export function weekRows(people: MeetPerson[], now = Date.now()): WeekRow[] {
  const kept = people.filter((p) => !isNotRelevant(p));
  const midnight = new Date(now).setHours(0, 0, 0, 0);
  const today = dayOf(now);
  const inWeek = (time: number) => time >= midnight && time < midnight + WEEK;
  type Row = WeekRow & { at: number };

  const due: Row[] = needsOf(kept, now).flatMap((need): Row[] => {
    const text = DUE_NOW[need.kind]?.(firstName(need.person.name));
    if (!text) return [];
    const key = `due-${need.person.id}`;
    const day = dayLabel(new Date(now));
    return [{ key, day, text, href: need.href, today: true, at: midnight }];
  });
  const calls: Row[] = kept
    .filter((p) => p.meeting?.status === "planned" && inWeek(starts(p)))
    .filter((p) => !callIsOver(p.meeting!, now))
    .map((p) => {
      const at = new Date(starts(p));
      const time = at.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
      return {
        key: `call-${p.id}`,
        day: dayLabel(at),
        text: `Call with ${firstName(p.name)}, ${time}`,
        href: `/conversations/${p.id}/before`,
        today: dayOf(at.getTime()) === today,
        at: at.getTime(),
      };
    });
  const owed: Row[] = kept.flatMap((p) =>
    owedBy(p).map((promise, i): Row => {
      const set = promise.due ? Date.parse(`${promise.due.slice(0, 10)}T00:00:00`) : NaN;
      const isDue = set <= midnight;
      const dated = isDue || inWeek(set);
      return {
        key: `owed-${p.id}-${i}`,
        day: dated ? dayLabel(new Date(isDue ? now : set)) : "Owed",
        text: `${firstName(p.name)}: ${promise.text}`,
        href: `/conversations/${p.id}/after`,
        today: isDue,
        at: isDue ? midnight : dated ? set : Number.MAX_SAFE_INTEGER,
      };
    }),
  );
  return [...due, ...calls, ...owed]
    .sort((a, b) => a.at - b.at)
    .slice(0, 6)
    .map(({ key, day, text, href, today }) => ({ key, day, text, href, today }));
}

/** The best people still to write to, leaving out those already on the page. */
export const nextToWrite = (people: MeetPerson[], shown: string[], n = 3): MeetPerson[] =>
  sortPeople(
    people.filter(
      (p) =>
        !shown.includes(p.id) &&
        !isNotRelevant(p) &&
        !isInTouch(p) &&
        !notNowOf(p) &&
        ["none", "written"].includes(p.conversation) &&
        usableEmail(p),
    ),
    "fit",
  ).slice(0, n);

/** People the latest search added. */
export const newPeople = (people: MeetPerson[], n = 3): MeetPerson[] =>
  sortPeople(
    people.filter((p) => p.is_new && !isNotRelevant(p)),
    "fit",
  ).slice(0, n);

export interface LeadWords {
  /** Who and when. */
  tag: string;
  /** The next step. */
  title: string;
  /** Their words, or the reason. */
  quote: string;
}

/** What the large card says, each thing once. A date is shown only when there is one. */
export function leadWords(need: Need, now = Date.now()): LeadWords {
  const { person, kind, detail } = need;
  const name = person.name;
  const first = firstName(name);
  const ago = (iso: string | null | undefined) => {
    const words = agoText(iso, now);
    return words ? ` ${words}` : "";
  };
  const when = person.meeting?.starts_at ? `, ${callTime(person.meeting.starts_at)}` : "";
  switch (kind) {
    case "answered": {
      const answer = person.answer;
      return {
        tag: `${name} answered${ago(answer?.received_at)}`,
        title: `Answer ${first}`,
        quote: answer?.their_text || detail,
      };
    }
    case "late":
      return { tag: `Your promise to ${name} is late`, title: detail, quote: "" };
    case "owed":
      return { tag: `You promised ${name}`, title: detail, quote: "" };
    case "call_over":
      return { tag: `Your call with ${name}${when}`, title: "Say how it went", quote: why(person) };
    case "call_soon":
    case "call":
      return { tag: `Call with ${name}${when}`, title: "Prepare the call", quote: why(person) };
    case "ask_again":
      return {
        tag: `${name} said not now${ago(notNowOf(person)?.since)}`,
        title: `Ask ${first} again`,
        quote: detail,
      };
    case "draft":
      return { tag: "The message is written", title: "Read it and say yes", quote: detail };
    case "to_write":
      return { tag: "Worth writing to", title: `Write to ${first}`, quote: detail };
    case "found":
      return { tag: "Best match so far", title: `${first} is worth meeting`, quote: detail };
  }
}
