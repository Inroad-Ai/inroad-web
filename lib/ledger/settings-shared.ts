import { isNewAccount } from "./account";
import { SHARED, saveSetting, settingsStores } from "./settings-store";
import type { Settings } from "./settings-store";
import { PIPELINE_KEYS } from "./types";
import type { PipelineKey } from "./types";
import { workStore } from "./work";

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Data saved before these settings became one for the person can still hold four different values.
 * What the person changed wins over what we shipped, and the pipeline they look at wins over the
 * others. Nobody may lose a "leave me out", so those lists are added up.
 */
export function agreeOnSettings(open: PipelineKey): void {
  const order = [open, ...PIPELINE_KEYS.filter((key) => key !== open)];
  const started = PIPELINE_KEYS.some((key) => isNewAccount(workStore(key).get()));
  const change: Partial<Settings> = {};

  const agree = <K extends (typeof SHARED)[number]>(name: K) => {
    const values = order.map((key) => settingsStores.of(key).get()[name]);
    if (values.every((value) => same(value, values[0]))) return;
    const own = order.filter(
      (key) => !same(settingsStores.of(key).get()[name], settingsStores.of(key).getInitial()[name]),
    );
    // The four example people live in two cities. A real person has one.
    const from = own[0] ?? (started && name === "city" ? "find" : undefined);
    if (from) change[name] = settingsStores.of(from).get()[name];
    if (name === "leaveOut" && own.length)
      change.leaveOut = [...new Set(own.flatMap((key) => settingsStores.of(key).get().leaveOut))];
  };
  SHARED.forEach(agree);
  if (Object.keys(change).length) saveSetting(open, change);
}
