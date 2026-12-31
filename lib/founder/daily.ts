/** What the founder's Home shows, read from the list of companies and the messages. */

import type { FounderContact, FounderCustomer } from "@/lib/api-client/client";

import type { FounderCallSummary } from "./calls-api";
import type { Lead } from "./leads";
import { contactStage, reachedByCompany } from "./outcomes";

const GONE = new Set<FounderContact["status"]>(["sent", "contacted", "replied"]);

/** Nothing has gone out yet, so Home shows the first day. */
export function isFirstDay(contacts: FounderContact[]): boolean {
  return !contacts.some((c) => GONE.has(c.status) || c.status === "scheduled");
}

export interface FunnelStep {
  name: string;
  count: number;
}

/** `contacts` are those of one product. A booked call or a yes means they were written to
 * and answered, whatever the message says. */
export function funnel(
  companies: number,
  contacts: FounderContact[],
  calls: FounderCallSummary[] = [],
): FunnelStep[] {
  const byPerson = new Map(calls.map((call) => [call.person_id, call]));
  const stages = contacts.map((contact) => ({
    contact,
    stage: contactStage(contact, byPerson),
  }));
  const talked = (stage: string | null) => stage === "call_booked" || stage === "customer";
  const count = (test: (each: (typeof stages)[number]) => boolean) => stages.filter(test).length;
  const productId = contacts[0]?.product_id ?? "";
  const won = [...reachedByCompany(contacts, calls, productId).values()];
  return [
    { name: "Found", count: companies },
    { name: "Written", count: count((e) => e.contact.status !== "none" || talked(e.stage)) },
    { name: "Sent", count: count((e) => GONE.has(e.contact.status) || talked(e.stage)) },
    { name: "Answered", count: count((e) => e.contact.status === "replied" || talked(e.stage)) },
    { name: "Customer", count: won.filter((each) => each === "customer").length },
  ];
}

const counted = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

/** "1 reply and 6 emails wait for you." */
export function waitingLine(replies: number, drafts: number): string {
  const parts = [
    replies ? counted(replies, "reply", "replies") : "",
    drafts ? counted(drafts, "email", "emails") : "",
  ].filter(Boolean);
  if (!parts.length) return "Nothing waits for you.";
  const one = replies + drafts === 1;
  return `${parts.join(" and ")} ${one ? "waits" : "wait"} for you.`;
}

export type YesItem =
  { kind: "email"; contact: FounderContact } | { kind: "decide"; customer: FounderCustomer };

/** Written emails first, then one company with nobody and no way to reach. */
export function needsYes(contacts: FounderContact[], leads: Lead[], shown = 3): YesItem[] {
  const emails: YesItem[] = contacts
    .filter((c) => c.status === "draft")
    .map((contact) => ({ kind: "email", contact }));
  const unsure = leads.find(
    (lead) =>
      lead.state === "none" &&
      lead.stage === "not_started" &&
      !lead.customer.checking &&
      !lead.customer.contact.person,
  );
  const decide: YesItem[] = unsure ? [{ kind: "decide", customer: unsure.customer }] : [];
  return [...emails.slice(0, shown - decide.length), ...decide];
}

/** The latest finds first. */
export function newestFirst(customers: FounderCustomer[]): FounderCustomer[] {
  const at = (c: FounderCustomer) => Date.parse(c.found_at ?? "") || 0;
  return [...customers].sort((a, b) => at(b) - at(a) || a.rank - b.rank);
}

/** Emails set to go out from now to seven days on, soonest first. */
export function goingOut(contacts: FounderContact[], now: Date = new Date()): FounderContact[] {
  const from = now.getTime();
  const to = from + 7 * 24 * 60 * 60 * 1000;
  const at = (c: FounderContact) => Date.parse(c.scheduled_for ?? "");
  return contacts
    .filter((c) => c.status === "scheduled" && at(c) >= from && at(c) <= to)
    .sort((a, b) => at(a) - at(b));
}

export interface WeekItem {
  key: string;
  at: string;
  text: string;
  href: string;
}

const clock = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

/** The emails and booked calls of the next seven days, soonest first. */
export function thisWeek(
  contacts: FounderContact[],
  calls: FounderCallSummary[],
  now: Date = new Date(),
): WeekItem[] {
  const from = now.getTime();
  const to = from + 7 * 24 * 60 * 60 * 1000;
  const person = new Map(contacts.map((contact) => [contact.person_id, contact]));
  const sends = goingOut(contacts, now).map((contact) => ({
    key: `email-${contact.person_id}`,
    at: contact.scheduled_for ?? "",
    text: `Email to ${contact.name} goes out`,
    href: `/messages/new?person=${contact.person_id}`,
  }));
  const booked = calls.flatMap((call) => {
    const contact = person.get(call.person_id);
    const at = Date.parse(call.starts_at ?? "");
    const upcoming = call.meeting_status === "planned" && !call.result && at >= from && at <= to;
    if (!contact || !call.starts_at || !upcoming) return [];
    return {
      key: `call-${call.person_id}`,
      at: call.starts_at,
      text: `Call with ${contact.name}, ${clock(call.starts_at)}`,
      href: `/companies/${call.person_id}/prep`,
    };
  });
  return [...sends, ...booked].sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
}
