/** Side by side: the same questions asked about a few people, answered only from what the
 * API already knows. A fact nobody found is said to be not known, never guessed. */

import { z } from "zod";

import type { ConnectionPath, MeetPerson } from "@/lib/api-client/meet-people";

import { reachOf } from "./email-rule";
import { notNowOf } from "./meet-list";
import {
  FIT_BAND_LABEL,
  byRank,
  conversationOf,
  fitBand,
  isInTouch,
  isNotRelevant,
} from "./meet-people-view";

export const MIN_COMPARE = 2;
export const MAX_COMPARE = 3;

const personId = z.string().uuid();

export const compareHref = (ids: string[]): string => `/compare?people=${ids.join(",")}`;

/** The people named in the address, once each. Anything that is not an id is dropped. */
export function compareIds(value: string | null): string[] {
  const ids = (value ?? "").split(",").filter((id) => personId.safeParse(id).success);
  return [...new Set(ids)].slice(0, MAX_COMPARE);
}

export const canCompare = (count: number): boolean => count >= MIN_COMPARE && count <= MAX_COMPARE;

/** Why the picked people cannot be compared yet. Null when they can. */
export function compareHint(count: number): string | null {
  if (count < MIN_COMPARE) return "Pick one more to compare";
  return count > MAX_COMPARE ? `Pick ${MAX_COMPARE} or fewer to compare` : null;
}

export interface CompareAnswer {
  text: string;
  detail?: string;
  /** A real answer that speaks for this person. */
  yes: boolean;
}

export interface CompareRow {
  question: string;
  /** One answer for each person, in the order they are shown. */
  answers: CompareAnswer[];
}

const no = (text: string): CompareAnswer => ({ text, yes: false });

function shared(person: MeetPerson): CompareAnswer {
  const item = person.common_ground?.find((ground) => ground.kind !== "you_can_help");
  return item ? { text: item.text, yes: true } : no("Nothing found yet");
}

function help(person: MeetPerson): CompareAnswer {
  const item = person.common_ground?.find((ground) => ground.kind === "you_can_help");
  return item ? { text: "Yes", detail: item.text, yes: true } : no("Not known");
}

function likesMessages(person: MeetPerson): CompareAnswer {
  const talk = person.open_to_talk;
  return talk
    ? { text: "Yes, they say so", detail: `"${talk.quote}"`, yes: true }
    : no("Not known");
}

const alreadyWritten = (person: MeetPerson): boolean =>
  isInTouch(person) || !["none", "written"].includes(conversationOf(person));

/** `paths` is null when the connections could not be read. */
function introducer(person: MeetPerson, paths: ConnectionPath[] | null): CompareAnswer {
  if (alreadyWritten(person)) return no("You are already in touch");
  if (!paths) return no("We could not check this");
  const path = paths.find((one) => one.to_person_id === person.id);
  return path ? { text: `Maybe ${path.via_name}`, detail: path.text, yes: true } : no("Nobody yet");
}

function reach(person: MeetPerson): CompareAnswer {
  const { label } = reachOf(person);
  return label === "Not found" ? no("No email yet") : { text: label, yes: true };
}

function match(person: MeetPerson): CompareAnswer {
  const band = fitBand(person.fit);
  if (!band) return no("Not scored yet");
  return { text: FIT_BAND_LABEL[band], detail: `${person.fit} of 100`, yes: band === "strong" };
}

export function compareRows(people: MeetPerson[], paths: ConnectionPath[] | null): CompareRow[] {
  const ask = (question: string, answer: (person: MeetPerson) => CompareAnswer): CompareRow => ({
    question,
    answers: people.map(answer),
  });
  return [
    ask("What do you share?", shared),
    ask("Can you help them?", help),
    ask("Do they like messages?", likesMessages),
    ask("Can somebody introduce you?", (person) => introducer(person, paths)),
    ask("How can you reach them?", reach),
    ask("How well do they match?", match),
  ];
}

export type FirstToMeet =
  | { kind: "person"; person: MeetPerson }
  /** Two or more people rank the same, so nobody is put first. */
  | { kind: "tie" }
  | { kind: "nobody_left" };

/** Who to write to first: the highest in the API's own order, among people not written to. */
export function firstToMeet(people: MeetPerson[]): FirstToMeet {
  const [first, second] = people
    .filter((person) => !isNotRelevant(person) && !notNowOf(person) && !alreadyWritten(person))
    .sort(byRank);
  if (!first) return { kind: "nobody_left" };
  return second && byRank(first, second) === 0
    ? { kind: "tie" }
    : { kind: "person", person: first };
}
