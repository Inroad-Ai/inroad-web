import { INFO } from "./data";
import { sessionStore } from "./session";
import { settingsStores } from "./settings-store";
import type { Settings } from "./settings-store";
import { asksOwn } from "./setup-own-facts";
import type { Run } from "./setup-run";
import { patchSetup, setupStore, signature } from "./setup-store";
import { PIPELINE_KEYS } from "./types";
import type { PipelineKey } from "./types";
import { endText } from "./work-send";

/** The end of the message, or empty while we do not know who signs it. */
export const endFor = (name: string, settings: Settings) => (name ? endText(settings) : "");

/** The end of a message in setup. The last line of our example is not for somebody with a wish of their own. */
export const ownEnd = (pipeline: PipelineKey, run: Run, name: string, settings: Settings) => {
  const { line } = settingsStores.of(pipeline).getInitial();
  const shipped = settings.line === line && asksOwn(pipeline, run);
  return endFor(name, shipped ? { ...settings, line: "" } : settings);
};

/**
 * Saves the name a person typed under their first message, so every later message ends the same.
 * The line under the name goes when it still is the one of the example person.
 */
export function signAs(name: string): void {
  patchSetup({ name });
  saveName(name);
}

function saveName(name: string): void {
  for (const pipeline of PIPELINE_KEYS)
    settingsStores.change(pipeline, (settings) => ({
      ...settings,
      name,
      line: settings.name === INFO[pipeline].person ? "" : settings.line,
    }));
}

const SHARED = /^(hi|hello|hey|info|mail|contact|team|office|admin|sales|support|me|test)\d*$/i;

/** A first guess at a name: ravi.menon@shop.example becomes Ravi Menon, info@shop.example Shop. */
export function nameOfEmail(email: string): string {
  const [user = "", site = ""] = email.split("@");
  const words = (SHARED.test(user) ? (site.split(".")[0] ?? "") : (user.split("+")[0] ?? ""))
    .split(/[._\-\d]+/)
    .filter(Boolean);
  return words.map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`).join(" ");
}

/**
 * Somebody who leaves setup without signing is still not our example person. Their own email gives
 * the name until they sign or change it in Settings. Without an email the name stays empty.
 */
export function nameFromSignUp(own: boolean): void {
  const { email } = sessionStore.get();
  if (signature("find", email, setupStore.get().name, own)) return;
  const name = nameOfEmail(email);
  const untouched = PIPELINE_KEYS.every(
    (key) => settingsStores.of(key).get().name === INFO[key].person,
  );
  if (untouched) saveName(name);
}
