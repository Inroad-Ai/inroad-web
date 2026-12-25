import { connectionStores } from "./connections-store";
import { knowsStores } from "./knows-store";
import { downloadText } from "./own-files";
import { reportStores } from "./reports-store";
import { rulesStores } from "./rules-store";
import { logStep } from "./settings-log";
import { saveSetting, settingsStores } from "./settings-store";
import { PIPELINE_KEYS } from "./types";
import type { PipelineKey } from "./types";
import { wordsStores } from "./words-store";
import { workStore } from "./work";
import { homeStores } from "./work-home";

export const DELETE_DAY = "3 February";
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
  const undos = [saveSetting(pipeline, { deleteOn: on ? DELETE_DAY : "" })];
  undos.push(
    logStep(
      pipeline,
      on
        ? {
            title: "You asked to delete your account",
            detail: `Everything will be deleted on ${DELETE_DAY}`,
          }
        : { title: "You stopped the delete", detail: "Nothing was lost" },
      true,
    ),
  );
  return () => undos.forEach((undo) => undo());
}
