/** The founder's deals board: each customer's column, what may be moved where, and what the
 * card says. A card comes from the company the API keeps (its stage) and from the customer the
 * founder wrote to (the message status), joined on the website. A booked call or a yes or no
 * from that customer is read on top. */

import type { FounderContact, FounderRun } from "@/lib/api-client/client";
import { companyDisplayName } from "@/lib/company-brief";
import type { DealResult, FounderCallSummary } from "@/lib/founder/calls-api";
import { companyKey } from "@/lib/founder/customers";
import { isSearching, liveCustomerHref } from "@/lib/founder/live";
import { shownRun } from "@/lib/founder/searches";
import type { Company, PersonStage, PipelineStage } from "@/lib/types";

export type BoardColumn = "written" | "sent" | "answered" | "call_booked" | "customer";
export type DealColumn = BoardColumn | "lost";

export const BOARD_COLUMNS: { id: BoardColumn; label: string; hint: string; foot: string }[] = [
  {
    id: "written",
    label: "Written",
    hint: "Waits for your yes",
    foot: "Moves on when you send it",
  },
  {
    id: "sent",
    label: "Sent",
    hint: "Waiting for their answer",
    foot: "Moves on when they write back",
  },
  {
    id: "answered",
    label: "Answered",
    hint: "Answer within a day",
    foot: "Move it when they pick a time",
  },
  {
    id: "call_booked",
    label: "Call booked",
    hint: "Get ready for the call",
    foot: "Move it after the call",
  },
  { id: "customer", label: "Customer", hint: "They said yes", foot: "" },
];

export const COLUMN_LABEL: Record<DealColumn, string> = {
  written: "Written",
  sent: "Sent",
  answered: "Answered",
  call_booked: "Call booked",
  customer: "Customer",
  lost: "Said no",
};

const RANK: Record<BoardColumn, number> = {
  written: 0,
  sent: 1,
  answered: 2,
  call_booked: 3,
  customer: 4,
};

/** "researched" says nothing about a message, so it puts no card on the board by itself. */
const STAGE_COLUMN: Record<PipelineStage, DealColumn | null> = {
  researched: null,
  contacted: "sent",
  responded: "answered",
  interviewing: "call_booked",
  closed: "customer",
  rejected: "lost",
};

const COMPANY_STAGE: Partial<Record<DealColumn, PipelineStage>> = {
  sent: "contacted",
  answered: "responded",
  call_booked: "interviewing",
  customer: "closed",
  lost: "rejected",
};

const PERSON_STAGE: Partial<Record<DealColumn, PersonStage>> = {
  sent: "contacted",
  answered: "replied",
};

export function stageColumn(stage: PipelineStage): DealColumn | null {
  return STAGE_COLUMN[stage];
}

export function contactColumn(status: FounderContact["status"]): BoardColumn | null {
  switch (status) {
    case "draft":
    case "scheduled":
      return "written";
    case "sent":
    case "contacted":
      return "sent";
    case "replied":
      return "answered";
    default:
      return null;
  }
}

export function hostKey(address: string | null | undefined): string | null {
  const raw = address?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw.includes("://") ? raw : `https://${raw}`);
    return url.hostname.toLowerCase().replace(/^www\./, "") || null;
  } catch {
    return null;
  }
}

export interface Deal {
  id: string;
  name: string;
  logoUrl: string | null;
  column: DealColumn;
  companyId: string | null;
  /** The website's host, and the key of the customer written to: how the search knows it. */
  host: string | null;
  customerKey: string | null;
  href: string;
  /** The customer written to; calls and decisions are kept on them. */
  personId: string | null;
  status: FounderContact["status"];
  result: DealResult | null;
  /** Why they said no, as the founder wrote it down. */
  lostReason: string | null;
  meetingAt: string | null;
  meetingDone: boolean;
  why: string;
  notes: string | null;
  foundAt: string | null;
  sentAt: string | null;
  scheduledFor: string | null;
}

const furthest = (a: DealColumn | null, b: BoardColumn | null): DealColumn | null => {
  if (a === "lost" || !b) return a;
  if (!a) return b;
  return RANK[b] > RANK[a] ? b : a;
};

/** A yes or a no settles the card; otherwise the furthest of stage, message and call. */
function columnOf(
  company: Company | null,
  contact: FounderContact | null,
  call: FounderCallSummary | null,
): DealColumn | null {
  if (call?.result === "won") return "customer";
  if (call?.result === "no") return "lost";
  const known = furthest(
    company ? stageColumn(company.stage) : null,
    contact ? contactColumn(contact.status) : null,
  );
  return furthest(known, call?.starts_at ? "call_booked" : null);
}

/** Which of several people at one company the card is about: a decision, then a call, then
 * the furthest message. */
const contactRank = (contact: FounderContact, call: FounderCallSummary | undefined): number => {
  if (call?.result) return 20;
  if (call?.starts_at) return 10;
  const column = contactColumn(contact.status);
  return column ? RANK[column] : -1;
};

function deal(
  company: Company | null,
  contact: FounderContact | null,
  call: FounderCallSummary | null,
): Deal | null {
  const column = columnOf(company, contact, call);
  if (!column) return null;
  return {
    id: company?.id ?? contact?.person_id ?? "",
    name: contact?.customer.name ?? (company ? companyDisplayName(withTitle(company)) : ""),
    logoUrl: company?.logo_url ?? null,
    column,
    companyId: company?.id ?? null,
    host: hostKey(company?.domain ?? contact?.customer.url),
    customerKey: contact ? companyKey(contact.customer) : null,
    href: "",
    personId: contact?.person_id ?? null,
    status: contact?.status ?? "none",
    result: call?.result ?? null,
    lostReason: call?.lost_reason ?? null,
    meetingAt: call?.starts_at ?? null,
    meetingDone: call?.meeting_status === "done",
    why: contact?.customer.why?.trim() || company?.homepage_description?.trim() || "",
    notes: company?.notes?.trim() || null,
    foundAt: company?.created_at ?? null,
    sentAt: contact?.sent_at ?? contact?.contacted_at ?? company?.contacted_at ?? null,
    scheduledFor: contact?.status === "scheduled" ? (contact.scheduled_for ?? null) : null,
  };
}

const withTitle = (company: Company) => ({
  domain: company.domain,
  homepage_title: company.homepage_title ?? null,
});

/** One card per company; a customer with no company row gets a card of their own. */
export function dealsFrom(
  companies: Company[],
  contacts: FounderContact[],
  calls: FounderCallSummary[] = [],
  latest: FounderRun | null = null,
): Deal[] {
  const callOf = new Map(calls.map((call) => [call.person_id, call]));
  const byHost = new Map<string, FounderContact>();
  const hosts = new Set(companies.map((company) => hostKey(company.domain)));
  const alone: FounderContact[] = [];
  const rank = (contact: FounderContact) => contactRank(contact, callOf.get(contact.person_id));
  for (const contact of contacts) {
    const host = hostKey(contact.customer.url);
    if (!host || !hosts.has(host)) {
      alone.push(contact);
      continue;
    }
    const held = byHost.get(host);
    if (!held || rank(contact) > rank(held)) byHost.set(host, contact);
  }
  return [
    ...companies.map((company) => {
      const contact = byHost.get(hostKey(company.domain) ?? "") ?? null;
      const call = (contact && callOf.get(contact.person_id)) ?? callOf.get(company.id);
      return deal(company, contact, call ?? null);
    }),
    ...alone.map((contact) => deal(null, contact, callOf.get(contact.person_id) ?? null)),
  ]
    .filter((card): card is Deal => card !== null)
    .map((card) => ({ ...card, href: cardHref(card, latest) }));
}

export function boardOf(deals: Deal[]): Record<DealColumn, Deal[]> {
  const board: Record<DealColumn, Deal[]> = {
    written: [],
    sent: [],
    answered: [],
    call_booked: [],
    customer: [],
    lost: [],
  };
  for (const card of deals) board[card.column].push(card);
  return board;
}

/** Where a card may go. A reply and a booked call are floors: the card cannot go back behind
 * them, because they would put it straight back. A scheduled message still goes out, so its
 * card stays where it is. */
export function moveTargets(card: Deal): DealColumn[] {
  if (card.status === "scheduled" && !card.meetingAt && !card.result) return [];
  const columns: DealColumn[] = ["sent", "answered", "call_booked", "customer", "lost"];
  const replied = card.companyId && card.status === "replied" ? RANK.answered : 0;
  const floor = card.meetingAt ? RANK.call_booked : replied;
  return columns
    .filter((column) => column !== card.column)
    .filter((column) => column === "lost" || RANK[column] >= floor);
}

export const canMove = (card: Deal, column: DealColumn): boolean =>
  moveTargets(card).includes(column);

export interface MovePlan {
  /** Take back the yes or no first, or it would hold the card where it is. */
  undo: string | null;
  person: { id: string; stage: PersonStage } | null;
  result: { id: string; result: "won" | "no" } | null;
  company: { id: string; stage: PipelineStage } | null;
  /** Where the founder books the call, when none is booked yet. */
  book: string | null;
}

const NOTHING: MovePlan = { undo: null, person: null, result: null, company: null, book: null };

const companyMove = (card: Deal, column: DealColumn): MovePlan["company"] => {
  const stage = COMPANY_STAGE[column];
  return card.companyId && stage ? { id: card.companyId, stage } : null;
};

/** The calls a move makes. A draft that is moved on was sent by hand, so the person is marked
 * contacted as well and the Emails page does not offer to send it again. */
export function movePlan(card: Deal, column: DealColumn): MovePlan | null {
  if (!canMove(card, column)) return null;
  const person = card.personId;
  if (!person) return { ...NOTHING, company: companyMove(card, column) };
  const undo = card.result ? person : null;
  if (column === "customer" || column === "lost") {
    // The result endpoint moves the stages for a yes; a no leaves them to us.
    return {
      ...NOTHING,
      result: { id: person, result: column === "customer" ? "won" : "no" },
      company: column === "lost" ? companyMove(card, column) : null,
    };
  }
  if (column === "call_booked") {
    const settled = card.column === "customer" || card.column === "lost";
    return {
      ...NOTHING,
      undo,
      company: settled ? companyMove(card, column) : null,
      book: card.meetingAt ? null : `/companies/${person}/prep`,
    };
  }
  const stage = PERSON_STAGE[column];
  const markPerson = card.companyId ? card.status === "draft" : true;
  return {
    ...NOTHING,
    undo,
    person:
      markPerson && stage ? { id: person, stage: card.companyId ? "contacted" : stage } : null,
    company: companyMove(card, column),
  };
}

/** Recording a message nobody sent from here as sent asks first. */
export const needsConfirm = (card: Deal, column: DealColumn): boolean =>
  card.status === "draft" && !card.result && column !== "lost" && column !== "call_booked";

export interface DealAction {
  label: string;
  href: string;
  main: boolean;
}

const QUIET_DAYS = 7;

export function daysSince(iso: string | null, now: number): number | null {
  if (!iso) return null;
  const at = Date.parse(iso);
  return Number.isNaN(at) ? null : Math.max(0, Math.floor((now - at) / 86_400_000));
}

export function ageLabel(card: Deal, now: number): string {
  const days = card.column === "sent" ? daysSince(card.sentAt, now) : null;
  if (days === null) return "";
  return days === 0 ? "Today" : `${days} ${days === 1 ? "day" : "days"}`;
}

export function isQuiet(card: Deal, now: number): boolean {
  return card.column === "sent" && (daysSince(card.sentAt, now) ?? 0) >= QUIET_DAYS;
}

const dayMonth = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

const callTime = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

const callIsOver = (card: Deal, now: number) =>
  card.meetingDone || Boolean(card.meetingAt && Date.parse(card.meetingAt) < now);

export function cardLine(card: Deal, now: number): string {
  if (card.column === "call_booked" && card.meetingAt) {
    return callIsOver(card, now) ? "How did the call go?" : callTime(card.meetingAt);
  }
  if (card.column === "written" && card.scheduledFor) {
    return `Goes out ${dayMonth(card.scheduledFor)}`;
  }
  if (card.column === "sent") {
    const days = daysSince(card.sentAt, now);
    if (days === null) return "Waiting for their answer";
    return days === 0 ? "Sent today" : `No answer for ${days} ${days === 1 ? "day" : "days"}`;
  }
  if (card.column === "answered") return "They wrote back";
  if (card.column === "lost") return card.lostReason ?? card.notes ?? "No reason written down";
  return card.why;
}

/** Only the dates we hold; the day of the yes is not kept. */
export function historyOf(card: Deal): { date: string; label: string }[] {
  return [
    ...(card.foundAt ? [{ date: dayMonth(card.foundAt), label: "Found" }] : []),
    ...(card.sentAt ? [{ date: dayMonth(card.sentAt), label: "Email sent" }] : []),
    ...(card.meetingDone && card.meetingAt
      ? [{ date: dayMonth(card.meetingAt), label: "Call" }]
      : []),
  ];
}

/** The customer's panel over the Companies list, found in the current product's search. One
 * that is not in that list opens as a person, and failing that the list itself. */
export function cardHref(card: Deal, latest: FounderRun | null): string {
  const shown = latest ? shownRun(latest) : null;
  const customers = shown?.customers ?? [];
  const customer =
    customers.find((each) => companyKey(each) === card.customerKey) ??
    (card.host ? customers.find((each) => hostKey(each.url) === card.host) : undefined);
  if (latest && shown && customer) return liveCustomerHref(shown, customer, isSearching(latest));
  return card.personId ? `/contacts/${card.personId}` : "/companies";
}

export function cardAction(card: Deal, now: number): DealAction | null {
  const person = card.personId;
  switch (card.column) {
    case "written":
      if (!person) return null;
      return {
        label: card.status === "scheduled" ? "Change the time" : "Read the email",
        href: `/messages/new?person=${person}`,
        main: false,
      };
    case "sent":
      if (!person) return null;
      return isQuiet(card, now)
        ? { label: "Write a reminder", href: `/messages/new?person=${person}`, main: true }
        : { label: "Open the email", href: `/messages/${person}`, main: false };
    case "answered":
      return person
        ? { label: "Read their answer", href: `/messages/${person}/reply`, main: true }
        : null;
    case "call_booked":
      if (!person) return null;
      if (callIsOver(card, now)) {
        return { label: "After the call", href: `/companies/${person}/done`, main: true };
      }
      return {
        label: card.meetingAt ? "Prepare the call" : "Book the call",
        href: `/companies/${person}/prep`,
        main: true,
      };
    case "customer":
      return person
        ? { label: "See how it happened", href: `/companies/${person}/done`, main: false }
        : null;
    default:
      return null;
  }
}

/** The line over the board: who needs the founder first. */
export function headline(board: Record<DealColumn, Deal[]>): string {
  const [first, second, ...rest] = board.answered.map((card) => card.name);
  if (first) {
    if (!second) return `${first} needs you today`;
    return rest.length
      ? `${first}, ${second} and ${rest.length} more need you today`
      : `${first} and ${second} need you today`;
  }
  const waiting = board.written.filter((card) => card.status === "draft").length;
  if (waiting) {
    return waiting === 1 ? "1 email waits for your yes" : `${waiting} emails wait for your yes`;
  }
  return "Nothing needs you today";
}
