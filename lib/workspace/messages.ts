"use client";

import { useLiveMessages } from "@/lib/data/threads";

import { useCurrentUser } from "./goals";
import { useUserState } from "./store";

export type Cadence = "Light" | "Standard" | "Aggressive";
export type Tone = "Warm" | "Direct" | "Formal";

export interface OutreachSettings {
  senderName: string;
  tone: Tone;
  cadence: Cadence;
  /** Hours in the recipient's time zone. */
  windowStart: number;
  windowEnd: number;
  perDay: number;
  signature: string;
  neverContact: string[];
}

/** Messages per person, first one included. */
export const CADENCE_MAX: Record<Cadence, number> = { Light: 2, Standard: 3, Aggressive: 4 };

export const DEFAULT_SETTINGS: OutreachSettings = {
  senderName: "",
  tone: "Warm",
  cadence: "Standard",
  windowStart: 9,
  windowEnd: 17,
  perDay: 20,
  signature: "",
  neverContact: [],
};

const SETTINGS_KEY = "msg:settings";

export function useOutreachSettings() {
  return useUserState<OutreachSettings>(SETTINGS_KEY, DEFAULT_SETTINGS);
}

export function windowText(s: OutreachSettings): string {
  const h = (n: number) => `${String(n).padStart(2, "0")}:00`;
  return `weekdays ${h(s.windowStart)} to ${h(s.windowEnd)} in their time`;
}

/** The signed-in user's threads. */
export function useMessages() {
  const { email, fullName } = useCurrentUser();
  const [settings] = useOutreachSettings();
  const { threads, stats } = useLiveMessages();

  return {
    threads,
    stats,
    settings,
    email,
    senderName: settings.senderName || fullName,
    maxMessages: CADENCE_MAX[settings.cadence],
    byPerson: (id: string) => threads.find((t) => t.personId === id),
  };
}
