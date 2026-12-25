import { DATA } from "./data";
import { PIPELINE_KEYS } from "./types";
import type { BoardCard, LedgerAction, PageKey } from "./types";

type Face = Pick<BoardCard, "label" | "action" | "tone">;

const page = (key: PageKey): LedgerAction => ({ kind: "page", page: key });
const NOTHING: Face = { label: "", action: { kind: "none" }, tone: "" };

const FACES: Record<string, Face> = {
  written: { label: "Read it", action: page("write"), tone: "" },
  "ready-to-send": { label: "Read the note", action: page("write"), tone: "" },
  sent: NOTHING,
  asked: NOTHING,
  answered: { label: "Read the answer", action: page("reply"), tone: "bl" },
  "call-booked": { label: "Prepare the call", action: page("prep"), tone: "bl" },
  interview: { label: "Prepare the interview", action: page("prep"), tone: "bl" },
  customer: { ...NOTHING, tone: "gr" },
  offer: { ...NOTHING, tone: "gr" },
  met: { ...NOTHING, tone: "gr" },
  "in-your-brief": { label: "See it in the brief", action: page("brief"), tone: "gr" },
};

const shipped = PIPELINE_KEYS.flatMap((key) =>
  DATA[key].board.flatMap((column) => column.cards.map((card) => ({ column: column.id, card }))),
);

/**
 * What a card says and does once it sits in a column. Back in its first place it is itself again.
 * A new account has no first places.
 */
export function cardIn(card: BoardCard, columnId: string, fresh = false): BoardCard {
  const first = fresh
    ? undefined
    : shipped.find(
        (entry) =>
          entry.column === columnId && entry.card.id === card.id && entry.card.sub === card.sub,
      );
  return first?.card ?? { ...card, ...(FACES[columnId] ?? NOTHING), when: "Today" };
}
