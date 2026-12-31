/** The Conversations page's search and filters: pure, so each rule is testable. */

import type { MeetPerson } from "@/lib/api-client/meet-people";

import { BOARD_COLUMNS, boardOf, needsYou, type BoardColumn } from "./conversations";
import { matchesWords } from "./list-search";

export interface ConversationFilters {
  q: string;
  stage: BoardColumn | "";
  /** Only the ones waiting for the user. */
  mine: boolean;
}

export interface ConversationRow {
  person: MeetPerson;
  column: BoardColumn;
}

export function conversationFilters(params: {
  get(name: string): string | null;
}): ConversationFilters {
  const stage = BOARD_COLUMNS.find((column) => column.id === params.get("stage"))?.id ?? "";
  return { q: params.get("q") ?? "", stage, mine: params.get("turn") === "yours" };
}

/** Everyone being written to who passes the filters, in the order of the stages. */
export function conversationRows(
  people: MeetPerson[],
  filters: ConversationFilters,
  now = Date.now(),
): ConversationRow[] {
  const board = boardOf(people);
  return BOARD_COLUMNS.flatMap((column) =>
    board[column.id].map((person) => ({ person, column: column.id })),
  ).filter(
    ({ person, column }) =>
      (!filters.stage || column === filters.stage) &&
      (!filters.mine || needsYou(person, column, now)) &&
      matchesWords(filters.q, [
        person.name,
        person.title,
        person.org,
        ...(person.common_ground ?? []).map((ground) => ground.text),
      ]),
  );
}
