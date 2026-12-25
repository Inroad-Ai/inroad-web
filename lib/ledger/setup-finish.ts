import { sessionStore } from "./session";
import { DATA } from "./data";
import { draftOf, finishLetter, rowDraft } from "./setup-letters";
import { END, NEW_LETTER, progressAt, resultRows, runs } from "./setup-run";
import type { Run } from "./setup-run";
import { announceReady, keepMessage, messageId, messageOf, saveWords } from "./setup-send";
import type { Draft, PipelineKey } from "./types";
import { workStore } from "./work";

/**
 * The row whose message is open, or the next one that still fits. The question about a market goes
 * to somebody who knows it, also when their company is not in the list.
 */
export function openRow(pipeline: PipelineKey, run: Run): number {
  const rows = resultRows(pipeline, run);
  if (pipeline === "map" && run.at === 0 && !run.out.includes(0)) return 0;
  return rows.includes(run.at) ? run.at : (rows[0] ?? run.at);
}

/** What we wrote ourselves, so not what the person changed by hand. */
const written = ({ groups, short }: Draft) => JSON.stringify([groups, short]);

/** A fact that changed after a message was kept also changes that message, until it goes out. */
function keepInStep(pipeline: PipelineKey, run: Run, open: number): void {
  const shipped = new Set((DATA[pipeline].board[0]?.cards ?? []).map((card) => card.id));
  for (const row of resultRows(pipeline, run)) {
    const draft = draftOf(pipeline, run, row);
    const id = messageId(pipeline, row, draft);
    const message = messageOf(workStore(pipeline).get(), id);
    const opened = row === open || run.letters[row] !== undefined || !shipped.has(id);
    if (!draft || !opened || message?.status !== "waiting") continue;
    if (written(message.draft) !== written(draft))
      saveWords(pipeline, id, draft, finishLetter(draft, run.letters[row] ?? NEW_LETTER, ""));
  }
}

/** Once the work is done, the first message waits in the pipeline like any other. */
export function finishRun(pipeline: PipelineKey, now: number): boolean {
  const run = runs.of(pipeline).get();
  if (!run.startedAt || run.halt || progressAt(run, now) < END) return false;
  if (resultRows(pipeline, run).length === 0) return true;
  const row = openRow(pipeline, run);
  const draft = draftOf(pipeline, run, row);
  if (!draft) return true;
  keepMessage(pipeline, row, draft);
  keepInStep(pipeline, run, row);
  if (run.emailMe) announceReady(pipeline, draft.to, sessionStore.get().email);
  return true;
}

let timer = 0;
/** Finishes the work after the person has gone on to another page. */
export function finishLater(pipeline: PipelineKey): void {
  window.clearTimeout(timer);
  const now = Date.now();
  if (finishRun(pipeline, now)) return;
  const run = runs.of(pipeline).get();
  if (!run.startedAt || run.halt) return;
  timer = window.setTimeout(
    () => finishRun(pipeline, Date.now()),
    (END - progressAt(run, now)) * 1000 + 50,
  );
}

/** The first result after this one that still fits and has not been sent. */
export function nextRow(pipeline: PipelineKey, run: Run, from: number): number | null {
  const rows = resultRows(pipeline, run);
  const work = workStore(pipeline).get();
  const waiting = rows.filter((row) => {
    const message = messageOf(work, messageId(pipeline, row, rowDraft(pipeline, row, "x")));
    return row !== from && (!message || message.status === "waiting");
  });
  return waiting.find((row) => rows.indexOf(row) > rows.indexOf(from)) ?? waiting[0] ?? null;
}
