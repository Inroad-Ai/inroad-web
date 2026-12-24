import { sessionStore } from "./session";
import { openRow } from "./setup-finish";
import { finishLetter, rowDraft } from "./setup-letters";
import type { FinishedLetter } from "./setup-letters";
import { NEW_LETTER, runs } from "./setup-run";
import type { Letter, Run } from "./setup-run";
import { keepMessage, messageId, saveWords, sendLater, sendNow } from "./setup-send";
import { setupStore, signature } from "./setup-store";
import type { Draft, PipelineKey } from "./types";
import { showToast } from "./ui-store";

export const signed = (pipeline: PipelineKey, name: string) =>
  name && pipeline === "find" ? `${name}, Fernlight` : name;

export interface OpenLetter {
  row: number;
  draft: Draft | null;
  letter: Letter;
  text: FinishedLetter | null;
  id: string;
}

/** The message that is open, with every change the person made to it. */
export function openLetter(
  pipeline: PipelineKey,
  run: Run,
  name: string,
  at = openRow(pipeline, run),
): OpenLetter {
  const letter = run.letters[at] ?? NEW_LETTER;
  const draft = rowDraft(pipeline, at, letter.reason, run.why);
  return {
    row: at,
    letter,
    draft,
    text: draft ? finishLetter(draft, letter, signed(pipeline, name)) : null,
    id: messageId(pipeline, at, draft),
  };
}

const openNow = (pipeline: PipelineKey) =>
  openLetter(
    pipeline,
    runs.of(pipeline).get(),
    signature(pipeline, sessionStore.get().email, setupStore.get().name),
  );

/** Records the open message in the pipeline with the words it has now. */
export function saveOpenLetter(pipeline: PipelineKey): OpenLetter {
  const open = openNow(pipeline);
  if (open.draft && open.text) {
    keepMessage(pipeline, open.row, open.draft);
    saveWords(pipeline, open.id, open.draft, open.text);
  }
  return open;
}

export type Delivery = "now" | "later";

/** Sends the open message, or plans it for tomorrow. Both can be taken back. */
export function deliver(pipeline: PipelineKey, how: Delivery): void {
  const { draft, id } = saveOpenLetter(pipeline);
  if (!draft) return;
  const undo = how === "now" ? sendNow(pipeline, id) : sendLater(pipeline, id);
  showToast(how === "now" ? `Sent to ${draft.to}` : `Goes to ${draft.to} tomorrow at 09:00`, undo);
}
