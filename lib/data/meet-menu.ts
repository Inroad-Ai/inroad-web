/** The numbers in the Meet people menu. */

import type { MeetPerson } from "@/lib/api-client/meet-people";

import { BOARD_COLUMNS, boardOf } from "./conversations";
import { isNotRelevant } from "./meet-people-view";

export const PEOPLE_TO_MEET = 5;
const MAX_BARS = 10;

export function menuCounts(people: MeetPerson[]) {
  const board = boardOf(people);
  return {
    people: people.filter((p) => !isNotRelevant(p)).length,
    messages: board.written.length,
    columns: BOARD_COLUMNS.map(({ id, label }) => ({ label, count: board[id].length })),
  };
}

/** "2 of 5 people met": a bar for each person up to ten, else one bar that fills. */
export function metProgress(people: MeetPerson[], toMeet: number | null | undefined) {
  const goal = toMeet && toMeet > 0 ? toMeet : PEOPLE_TO_MEET;
  const met = boardOf(people).met.length;
  const count = goal <= MAX_BARS ? goal : 1;
  const bars = Array.from({ length: count }, (_, i) => (goal <= MAX_BARS ? i < met : met >= goal));
  const share = Math.min(1, met / goal);
  return {
    met,
    goal,
    bars,
    share,
    label: `${met} of ${goal} ${goal === 1 ? "person" : "people"} met`,
  };
}

/** A small bar for a count, as one of five fixed heights. */
export const barLevel = (count: number, most: number): number =>
  count <= 0 ? 0 : Math.max(1, Math.round((count / Math.max(1, most)) * 4));
