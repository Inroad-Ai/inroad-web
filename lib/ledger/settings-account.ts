import { connectionStores } from "./connections-store";
import { knowsStores } from "./knows-store";
import { downloadText } from "./own-files";
import { reportStores } from "./reports-store";
import { rulesStores } from "./rules-store";
import { saveSetting, settingsStores } from "./settings-store";
import { PIPELINE_KEYS } from "./types";
import type { PipelineKey } from "./types";
import { wordsStores } from "./words-store";
import { changeWork, log, workStore } from "./work";
import { homeStores } from "./work-home";

export const DELETE_DAY = "11 January";
export const DATA_FILE = "inroad-my-data.json";

/** One file with all four pipelines: lists, messages, history, rules and settings. */
export function downloadEverything(): void {
  const all = Object.fromEntries(
    PIPELINE_KEYS.map((key) => [
      key,
      {
        ...workStore(key).get(),
        answers: homeStores.of(key).get().answers,
        whatWeKnow: knowsStores.of(key).get(),
        howWeChoose: rulesStores.of(key).get(),
        howWeWrite: wordsStores.of(key).get(),
        reports: reportStores.of(key).get(),
        connections: connectionStores.of(key).get(),
        settings: settingsStores.of(key).get(),
      },
    ]),
  );
  downloadText(DATA_FILE, JSON.stringify(all, null, 2));
}

/** The account holds every pipeline, so the date is set or taken away in all of them. */
export function planDelete(pipeline: PipelineKey, on: boolean): () => void {
  const undos = PIPELINE_KEYS.map((key) => saveSetting(key, { deleteOn: on ? DELETE_DAY : "" }));
  undos.push(
    changeWork(pipeline, (work) =>
      log(
        work,
        on ? "You asked to delete your account" : "You stopped the delete",
        on ? `Everything goes on ${DELETE_DAY}` : "Nothing was lost",
      ),
    ),
  );
  return () => undos.forEach((undo) => undo());
}
