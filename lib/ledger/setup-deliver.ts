import { sessionStore } from "./session";
import { settingsStores } from "./settings-store";
import { openRow } from "./setup-finish";
import { draftOf, finishLetter } from "./setup-letters";
import type { FinishedLetter } from "./setup-letters";
import { asksOwn } from "./setup-own-facts";
import { NEW_LETTER, runs } from "./setup-run";
import type { Letter, Run } from "./setup-run";
import { keepMessage, messageId, saveWords } from "./setup-send";
import { ownEnd } from "./setup-sign";
import { mayGo } from "./setup-stop";
import { setupStore, signature } from "./setup-store";
import type { Draft, PipelineKey } from "./types";
import { showToast } from "./ui-store";
import { sendMessage } from "./work";
import { sayTime } from "./work-write";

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
  sign: string,
  at = openRow(pipeline, run),
): OpenLetter {
  const letter = run.letters[at] ?? NEW_LETTER;
  const draft = draftOf(pipeline, run, at);
  return {
    row: at,
    letter,
    draft,
    text: draft ? finishLetter(draft, letter, sign) : null,
    id: messageId(pipeline, at, draft),
  };
}

function openNow(pipeline: PipelineKey): OpenLetter {
  const run = runs.of(pipeline).get();
  const name = signature(
    pipeline,
    sessionStore.get().email,
    setupStore.get().name,
    asksOwn(pipeline, run),
  );
  return openLetter(pipeline, run, ownEnd(pipeline, run, name, settingsStores.of(pipeline).get()));
}

/** Records the open message in the pipeline with the words it has now. */
export function saveOpenLetter(pipeline: PipelineKey): OpenLetter {
  const open = openNow(pipeline);
  if (open.draft && open.text) {
    keepMessage(pipeline, open.row, open.draft);
    saveWords(pipeline, open.id, open.draft, open.text);
  }
  return open;
}

/** Sends the open message, or plans it for a time, unless something stops it. Both can be undone. */
export function deliver(pipeline: PipelineKey, sendAt = ""): void {
  const { draft, id } = saveOpenLetter(pipeline);
  if (!draft || !mayGo(pipeline, id, sendAt)) return;
  const undo = sendMessage(pipeline, id, sendAt);
  showToast(sendAt ? `Goes to ${draft.to} ${sayTime(sendAt)}` : `Sent to ${draft.to}`, undo);
}
