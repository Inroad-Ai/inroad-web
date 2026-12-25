import { INFO } from "./data";
import { sessionStore } from "./session";
import { settingsStores } from "./settings-store";
import type { Settings } from "./settings-store";
import { patchSetup, setupStore, signature } from "./setup-store";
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
 * the name until they sign or change it in Settings.
 */
export function nameFromSignUp(): void {
  const { email } = sessionStore.get();
  if (signature("find", email, setupStore.get().name)) return;
  const name = nameOfEmail(email);
  const untouched = PIPELINE_KEYS.every(
    (key) => settingsStores.of(key).get().name === INFO[key].person,
  );
  if (name && untouched) saveName(name);
}
