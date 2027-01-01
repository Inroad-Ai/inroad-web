/** The Companies table: its tabs and filters, and the side by side comparison. */

import type { FounderRun } from "@/lib/api-client/client";

import { usesCompetitors } from "./competitors";
import { companyKey, listDate, waysToReach } from "./customers";
import { emailGroup, type EmailGroup } from "./emails";
import { placeOf } from "./facts";
import { failsACheck, FIT_LABEL, ratingOf, rulesLine, type FitRating } from "./fit";
import { leadBucket, type ContactFilter, type Lead } from "./leads";
import { bestFirst, fitLevel } from "./match";
import type { Reached } from "./outcomes";
import { sizeBand, sizeText, type SizeBand } from "./size";

/** A lead with how far calls have taken it. */
export type CompanyLead = Lead & { reached?: Reached | null };

export type CompanySort = "best" | "newest" | "ready";

/** best: the closest matches first. newest: the latest finds first. ready: the ones that can be
 * written to first. */
export function sortCompanies<T extends Lead>(leads: T[], sort: CompanySort): T[] {
  if (sort === "ready") return leads;
  if (sort === "best") return bestFirst(leads);
  const at = (lead: T) => Date.parse(lead.customer.found_at ?? "") || 0;
  return [...leads].sort((a, b) => at(b) - at(a) || a.customer.rank - b.customer.rank);
}

/** The kind of address we would write to, the same groups as on the Emails page. */
export function leadEmailGroup({ contact, customer }: Lead): EmailGroup {
  if (contact?.email) return emailGroup(contact);
  const found = customer.contact.email;
  if (!found?.value) return "none";
  return found.status === "verified" ? "verified" : "unchecked";
}

export type CompanyView = "write" | "waiting" | "talking" | "all";

export const VIEW_LABEL: Record<CompanyView, string> = {
  write: "Write to these",
  waiting: "Waiting for them",
  talking: "Talking",
  all: "All",
};

export const STATUS_FILTER_LABEL: Record<ContactFilter, string> = {
  any: "Any way to reach",
  ready: "We have their email",
  unsure: "Email not checked yet",
  company: "Contact page or phone",
  none: "No way to reach yet",
  draft: "Message written",
  sent: "Sent",
  replied: "Replied",
};

export function viewOf(lead: Pick<CompanyLead, "stage" | "reached">): Exclude<CompanyView, "all"> {
  if (lead.stage === "replied" || lead.reached) return "talking";
  return lead.stage === "sent" ? "waiting" : "write";
}

export function viewCounts(leads: CompanyLead[]): Record<CompanyView, number> {
  const counts = { write: 0, waiting: 0, talking: 0, all: leads.length };
  for (const lead of leads) counts[viewOf(lead)] += 1;
  return counts;
}

export interface CompanyFilters {
  view: CompanyView;
  status: ContactFilter;
  /** A customer type id, or "all". */
  type: string;
  query: string;
  /** Email kinds that are unticked in "Show only". */
  hidden: EmailGroup[];
  /** Fit ratings that are unticked in "Show only". */
  hiddenFit: FitRating[];
  /** Company size bands that are unticked in "Show only". */
  hiddenSize: SizeBand[];
  /** Leave out companies that fail one of the founder's checks. */
  noFails: boolean;
  /** Where they are, or "all". */
  place: string;
}

export const NO_FILTERS: CompanyFilters = {
  view: "all",
  status: "any",
  type: "all",
  query: "",
  hidden: [],
  hiddenFit: [],
  hiddenSize: [],
  noFails: false,
  place: "all",
};

/** How many filters are on: the ticks taken away, and with the selects beside them. The tab and
 * the search box show themselves, so they do not count. */
export function countFilters(filters: CompanyFilters): { ticks: number; all: number } {
  const ticks =
    filters.hidden.length +
    filters.hiddenFit.length +
    filters.hiddenSize.length +
    (filters.noFails ? 1 : 0);
  const selects = (["status", "type", "place"] as const).filter(
    (key) => filters[key] !== NO_FILTERS[key],
  ).length;
  return { ticks, all: ticks + selects };
}

export function filterCompanies<T extends CompanyLead>(leads: T[], filters: CompanyFilters): T[] {
  const needle = filters.query.trim().toLowerCase();
  return leads.filter(
    (lead) =>
      (filters.view === "all" || viewOf(lead) === filters.view) &&
      (filters.status === "any" || leadBucket(lead) === filters.status) &&
      (filters.type === "all" || lead.customer.customer_type === filters.type) &&
      (filters.place === "all" || placeOf(lead.customer) === filters.place) &&
      !(filters.hidden.length && filters.hidden.includes(leadEmailGroup(lead))) &&
      // A company not rated yet is never hidden by its rating.
      !filters.hiddenFit.some((rating) => rating === ratingOf(lead.customer)) &&
      !(filters.hiddenSize.length && filters.hiddenSize.includes(sizeBand(lead.customer.staff))) &&
      !(filters.noFails && failsACheck(lead.customer)) &&
      [
        lead.customer.name,
        lead.customer.why,
        lead.customer.facts?.industry,
        placeOf(lead.customer),
        lead.customer.contact.person?.name,
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle),
  );
}

/** The places the companies are in, for the picker. */
export const placesOf = (leads: CompanyLead[]): string[] =>
  [...new Set(leads.flatMap((lead) => placeOf(lead.customer) ?? []))].sort();

export interface Loosen {
  key: keyof CompanyFilters;
  label: string;
  /** How many companies show once only this filter is taken away. */
  back: number;
}

/** When nothing passes: each filter that is on, and what comes back without it. */
export function loosenOptions(
  leads: CompanyLead[],
  filters: CompanyFilters,
  typeName: (id: string) => string,
): Loosen[] {
  const on: { key: keyof CompanyFilters; label: string }[] = [];
  if (filters.query.trim()) on.push({ key: "query", label: `Has "${filters.query.trim()}"` });
  if (filters.view !== "all") on.push({ key: "view", label: `Only "${VIEW_LABEL[filters.view]}"` });
  if (filters.status !== "any")
    on.push({ key: "status", label: `Only "${STATUS_FILTER_LABEL[filters.status]}"` });
  if (filters.type !== "all") on.push({ key: "type", label: `Only ${typeName(filters.type)}` });
  if (filters.place !== "all") on.push({ key: "place", label: `Only in ${filters.place}` });
  if (filters.hidden.length) on.push({ key: "hidden", label: "Only some kinds of email" });
  if (filters.hiddenFit.length) on.push({ key: "hiddenFit", label: "Only some matches" });
  if (filters.hiddenSize.length) on.push({ key: "hiddenSize", label: "Only some company sizes" });
  if (filters.noFails)
    on.push({ key: "noFails", label: "Only ones that break none of your rules" });
  return on.map((each) => ({
    ...each,
    back: filterCompanies(leads, { ...filters, [each.key]: NO_FILTERS[each.key] }).length,
  }));
}

/** "Today", else "16 Dec". */
export function foundDay(iso: string | null | undefined, now: Date = new Date()): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toDateString() === now.toDateString() ? "Today" : (listDate(iso) ?? "");
}

export const MOST_COMPARED = 3;

export const compareHref = (leads: Lead[]): string =>
  `/companies/compare?${leads
    .slice(0, MOST_COMPARED)
    .map((lead) => `company=${encodeURIComponent(companyKey(lead.customer))}`)
    .join("&")}`;

/** The emails of the ticked companies that already have a person to write to, or null. */
export function emailsHref(leads: Pick<Lead, "contact">[]): string | null {
  const ids = leads.flatMap((lead) => lead.contact?.person_id ?? []);
  if (!ids.length) return null;
  const people = ids.map(encodeURIComponent).join(",");
  return `/messages?people=${people}&person=${encodeURIComponent(ids[0])}`;
}

/** The leads an address asks to compare, in that order; unknown keys are left out. With
 * fewer than two asked, the first few read companies. */
export function comparedLeads(leads: Lead[], keys: string[]): Lead[] {
  const read = leads.filter((lead) => !lead.customer.checking);
  const byKey = new Map(read.map((lead) => [companyKey(lead.customer), lead]));
  const asked = [...new Set(keys)].flatMap((key) => byKey.get(key) ?? []);
  return (asked.length >= 2 ? asked : read).slice(0, MOST_COMPARED);
}

function reachScore({ customer, state }: Lead): number {
  if (customer.contact.email?.value && state === "ready") return 2;
  return state === "none" ? 0 : 1;
}

const score = (lead: Lead): number => (lead.customer.contact.person ? 2 : 0) + reachScore(lead);

const fitScore = (lead: Lead): number => lead.customer.fit?.score ?? 0;

const FIT_START: Record<number, string> = {
  4: "It is one of your best matches",
  3: "It is a good match",
};

/** Who to write to first: the closest match, then a named person and a way to reach them, then
 * the search's own order. */
export function startHere(leads: Lead[]): number {
  let best = 0;
  leads.forEach((lead, index) => {
    const top = leads[best];
    const ahead =
      fitLevel(lead.customer) - fitLevel(top.customer) ||
      score(lead) - score(top) ||
      fitScore(lead) - fitScore(top) ||
      top.customer.rank - lead.customer.rank;
    if (ahead > 0) best = index;
  });
  return best;
}

export function startReason(lead: Lead): string {
  const match = FIT_START[fitLevel(lead.customer)];
  const person = Boolean(lead.customer.contact.person);
  const email = reachScore(lead) === 2;
  const way =
    person && email
      ? "a named person and an email we checked"
      : person
        ? "a named person to write to"
        : email
          ? "an email we checked"
          : "";
  if (match) return way ? `${match}, with ${way}.` : `${match}.`;
  return way ? `It has ${way}.` : "The search ranked it highest of these.";
}

export interface CompareRow {
  question: string;
  answers: string[];
  /** Places with the best answer. */
  best: number[];
}

/** The places with the highest score, or none when all are the same. */
function bestFit(leads: Lead[]): number[] {
  const scores = leads.map(fitScore);
  const top = Math.max(...scores);
  if (scores.every((each) => each === top)) return [];
  return scores.flatMap((each, index) => (each === top ? [index] : []));
}

export function compareRows(leads: Lead[], run: Pick<FounderRun, "competitors">): CompareRow[] {
  const where = (test: (lead: Lead) => boolean) =>
    leads.flatMap((lead, index) => (test(lead) ? [index] : []));
  return [
    {
      question: "Do they need it now?",
      answers: leads.map((lead) => lead.customer.why || "No reason read yet"),
      best: [],
    },
    {
      question: "How well do they fit?",
      answers: leads.map(({ customer }) => {
        const rating = ratingOf(customer);
        if (!rating) return "Not rated yet";
        const rules = rulesLine(customer);
        return rules ? `${FIT_LABEL[rating]}. ${rules}` : FIT_LABEL[rating];
      }),
      best: bestFit(leads),
    },
    {
      question: "Can they pay?",
      answers: leads.map((lead) => sizeText(lead.customer.staff)),
      best: [],
    },
    {
      question: "Who decides?",
      answers: leads.map(({ customer }) => {
        const person = customer.contact.person;
        if (!person) return "Nobody found yet";
        return person.title ? `${person.name}, ${person.title}` : person.name;
      }),
      best: where((lead) => Boolean(lead.customer.contact.person)),
    },
    {
      question: "Can you reach them?",
      answers: leads.map((lead) => {
        const way = waysToReach(lead.customer)[0];
        if (!way) return "No way in yet";
        return way.note ? `${way.text} (${way.note.toLowerCase()})` : way.text;
      }),
      best: where((lead) => reachScore(lead) === 2),
    },
    {
      question: "Do they use a rival?",
      answers: leads.map((lead) => {
        const uses = usesCompetitors(lead.customer, run.competitors ?? []);
        return uses.length
          ? uses.map((use) => use.competitor.name).join(", ")
          : "Not on the pages we read";
      }),
      best: [],
    },
    {
      question: "Do they use your tools?",
      answers: leads.map(({ customer }) => {
        const tools = (customer.checks ?? []).find((check) => check.id === "tools");
        return tools?.result === "pass" ? tools.reason : "Ask which tools they use";
      }),
      best: where((lead) =>
        (lead.customer.checks ?? []).some((c) => c.id === "tools" && c.result === "pass"),
      ),
    },
    {
      question: "How long will it take?",
      answers: leads.map(() => "Ask when they want to start"),
      best: [],
    },
  ];
}
