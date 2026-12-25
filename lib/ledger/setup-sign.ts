import { INFO } from "./data";
import { settingsStores } from "./settings-store";
import type { Settings } from "./settings-store";
import { patchSetup } from "./setup-store";
import { PIPELINE_KEYS } from "./types";
import { endText } from "./work-send";

/** The end of the message, or empty while we do not know who signs it. */
export const endFor = (name: string, settings: Settings) => (name ? endText(settings) : "");

/**
 * Saves the name a person typed under their first message, so every later message ends the same.
 * The line under the name goes when it still is the one of the example person.
 */
export function signAs(name: string): void {
  patchSetup({ name });
  for (const pipeline of PIPELINE_KEYS)
    settingsStores.change(pipeline, (settings) => ({
      ...settings,
      name,
      line: settings.name === INFO[pipeline].person ? "" : settings.line,
    }));
}
