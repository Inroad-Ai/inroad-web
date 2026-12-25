"use client";

import { settingsStores } from "@/lib/ledger/settings-store";
import { shownTime } from "@/lib/ledger/shown-time";
import { useStore } from "@/lib/ledger/use-store";

/** Puts a past time in the time of the city the person chose in Settings. */
export function useShownTime(): (text: string) => string {
  const { city } = useStore(settingsStores.of("find"));
  return (text) => shownTime(text, city);
}
