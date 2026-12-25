import { DATA } from "./data";
import { nobodyFound } from "./draft-plain";
import type { Item, PipelineKey } from "./types";
import type { Work } from "./work";

/**
 * What the person has settled. Home, Tasks, the board, the week and the notices all ask here, so
 * a thing that is done on one page never stays open on another.
 */
export type Test = (work: Work) => boolean;

export type LetterState = "open" | "planned" | "sent" | "dropped";

/** Where a message is now. A letter that nobody opened yet is open as well. */
export function letterState(work: Work, id: string): LetterState {
  const status = work.messages.find((message) => message.id === id)?.status;
  if (status === "scheduled") return "planned";
  if (status === "sent") return "sent";
  return status === "skipped" ? "dropped" : "open";
}
export const handled =
  (id: string): Test =>
  (work) =>
    letterState(work, id) !== "open";
const left = (work: Work, id: string) => ["sent", "planned"].includes(letterState(work, id));

/** "Wednesday 09:00" stays, "Tomorrow 14:00" gets a small letter, to stand inside a sentence. */
export const goesAt = (time: string) => time.replace(/^To(?=day|morrow)/, "to");

const OFFER_LETTERS = [
  { id: "offer-yes", sent: "You said yes today", planned: "Your yes goes", settles: true },
  {
    id: "offer-week",
    sent: "You asked for a week more today",
    planned: "Your request goes",
    settles: true,
  },
  {
    id: "offer-question",
    sent: "You asked them a question today",
    planned: "Your question goes",
    settles: false,
  },
];

export interface OfferSaid {
  id: string;
  text: string;
  /** A question leaves the offer open. A yes or a request for time does not. */
  settles: boolean;
}

/** What the person last told the company behind the offer, or null while they said nothing. */
export function offerSaid(work: Work): OfferSaid | null {
  const letter = OFFER_LETTERS.find(({ id }) => left(work, id));
  if (!letter) return null;
  const { id, sent, planned, settles } = letter;
  const at = work.messages.find((message) => message.id === id)?.sendAt ?? "";
  const text = letterState(work, id) === "sent" ? sent : `${planned} ${goesAt(at)}`;
  return { id, text, settles };
}
export const offerSettled: Test = (work) => offerSaid(work)?.settles ?? false;

/** The title of a shipped approval, which is also its id. */
const yes = (pipeline: PipelineKey, place: number) =>
  DATA[pipeline].approvals[place]?.title ?? "no approval";

export const TWO_SOURCES = yes("map", 2);
export const numberPicked: Test = (work) => work.approved.includes(TWO_SOURCES);

export const PORTFOLIO = "Portfolio link";
export const HAS_LINK = "portfolio-link";
export const linkAdded: Test = (work) => work.approved.includes(HAS_LINK);
const missesLink = (item: Item) => item.missing === PORTFOLIO;
export const linkSettled: Test = (work) =>
  linkAdded(work) || work.approved.includes(yes("job", 2)) || !work.items.some(missesLink);

/** How many jobs in the list ask for a portfolio link that is not there. One number everywhere. */
export function linkAsked(items: Item[], whole = true): string {
  const jobs = items.filter(missesLink).length;
  return `${jobs}${whole ? ` of your ${items.length}` : ""} jobs ${jobs === 1 ? "asks" : "ask"} for it`;
}

export const itemDecided =
  (name: string): Test =>
  (work) => {
    const item = work.items.find((entry) => entry.name === name);
    return !item || !nobodyFound(item) || !["New", ""].includes(item.stage ?? "");
  };

const CALL = "call ";
/** How a finished call is kept, under the name of the person and the name of the company. */
export const callMarks = (names: string[]) => names.filter(Boolean).map((name) => `${CALL}${name}`);

/** A call is over once the person said how it went. */
export const callTold = (work: Work, name: string) => work.approved.includes(`${CALL}${name}`);

/** Moving somebody past the call says the same thing. */
export const callOver =
  (name: string): Test =>
  (work) =>
    callTold(work, name) || (work.board.at(-1)?.cards.some((card) => card.name === name) ?? false);

/** The company or person of the call we wrote a full plan for. */
export const MAIN_CALL_WITH: Record<PipelineKey, string> = {
  find: "Kestrel Travel",
  job: "Saffron Health",
  meet: "Rafael Lima",
  map: "",
};
export const mainCallOver = (pipeline: PipelineKey, work: Work) =>
  callOver(MAIN_CALL_WITH[pipeline])(work);

const answered: Test = (work) => work.replySent !== "";

/** When a line under "What reaches you next" has lost its point. */
const NEXT_OVER: Record<string, Test> = {
  "Your call with Ada starts soon": callOver(MAIN_CALL_WITH.find),
  "Clover Studio closes in one day": handled("clover-studio"),
  "Your interview starts soon": callOver(MAIN_CALL_WITH.job),
  "Beacon Maps waits for your answer": offerSettled,
  "Daniel’s two times run out": answered,
  "Your call with Rafael starts soon": callOver(MAIN_CALL_WITH.meet),
  "Say thanks to Hana": handled("thanks-hana-yousaf"),
};
export const nextIsOver = (work: Work, title: string) => NEXT_OVER[title]?.(work) ?? false;
