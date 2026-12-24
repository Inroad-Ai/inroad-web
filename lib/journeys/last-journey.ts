"use client";

import { useSyncExternalStore } from "react";

import { readStorage, writeStorage } from "@/lib/browser-storage";
import type { JourneyKey } from "@/lib/workspace/types";

const KEY = "inroad:last-journey";
const KNOWN: JourneyKey[] = ["job_seeker", "founder", "explore", "meet_people"];

const subscribeNever = () => () => {};

function read(): JourneyKey | null {
  const stored = readStorage(KEY);
  return KNOWN.find((journey) => journey === stored) ?? null;
}

/** The journey the person was last in, so the sidebar can draw the right menu before the goals load. */
export function useLastJourney(): JourneyKey | null {
  return useSyncExternalStore(subscribeNever, read, () => null);
}

export function rememberJourney(journey: JourneyKey): void {
  writeStorage(KEY, journey);
}
