"use client";

import { useLiveMessages } from "@/lib/data/threads";

import { useUserState } from "./store";

export interface OutreachSettings {
  /** Entries saved in this browser before the list moved to the server. */
  neverContact: string[];
}

const SETTINGS_KEY = "msg:settings";

export function useOutreachSettings() {
  return useUserState<OutreachSettings>(SETTINGS_KEY, { neverContact: [] });
}

/** The signed-in user's threads. */
export function useMessages() {
  const { threads, stats } = useLiveMessages();
  return { threads, stats, byPerson: (id: string) => threads.find((t) => t.personId === id) };
}
