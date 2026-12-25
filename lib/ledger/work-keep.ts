import { isNewAccount } from "./account";
import { briefStore, changeBriefQuietly, inBrief } from "./own-brief";
import type { BoardCard, PipelineKey } from "./types";
import { workStore } from "./work";
import { moveOnBoard } from "./work-board";
import { MAIN, threadCompany, threadFor, threadId, threadQuote } from "./work-threads";

const KEPT = "in-your-brief";

/** The conversation behind a card, or null when we have none. A new account has none yet. */
export function threadOfCard(
  pipeline: PipelineKey,
  card: Pick<BoardCard, "id" | "name">,
): string | null {
  if (isNewAccount(workStore(pipeline).get())) return null;
  const own = threadId(pipeline, card.id);
  if (own !== MAIN) return own;
  const main = threadFor(pipeline, MAIN);
  return main.who === card.name || threadCompany(main) === card.name ? MAIN : null;
}

export const noteId = (thread: string) => `reply-${thread}`;

/** Moves a card. On the map, a card in "In your brief" and its quote in the brief go together. */
export function moveTo(
  pipeline: PipelineKey,
  card: Pick<BoardCard, "id" | "name">,
  columnId: string,
  at = 0,
  bySelf = false,
): () => void {
  const undoMove = moveOnBoard(pipeline, card.id, columnId, at, bySelf);
  const thread = pipeline === "map" ? threadOfCard(pipeline, card) : null;
  if (!thread) return undoMove;
  const said = threadFor(pipeline, thread);
  const id = noteId(thread);
  const { notes, quote } = briefStore.get();
  const kept = inBrief({ notes }, id);
  if (kept === (columnId === KEPT)) return undoMove;
  const words = threadQuote(said);
  // The main quote stands at the top of the brief, so it leaves and comes back there.
  const undoNote = changeBriefQuietly(
    kept
      ? {
          notes: notes.filter((note) => note.id !== id),
          quote: quote === words ? "" : quote,
        }
      : {
          notes: [
            ...notes,
            { id, text: `“${words}”`, source: `${said.who}, ${threadCompany(said)}` },
          ],
          quote: quote || (thread === MAIN ? words : ""),
        },
  );
  return () => {
    undoNote();
    undoMove();
  };
}
