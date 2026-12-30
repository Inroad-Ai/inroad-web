import type { JourneyId } from "@/lib/api-client/pending-paths";
import { readStorage, removeStorage, writeStorage } from "@/lib/browser-storage";

import { JOURNEY_ORDER } from "./suggest";

const KEY = "inroad:landing-path";
const TEXT_KEY = "inroad:landing-text";

/** The path a visitor picked on the home page, if the value is one of the four offered. */
export function parseLandingPath(raw: unknown): JourneyId | null {
  return JOURNEY_ORDER.find((id) => id === raw) ?? null;
}

export function landingPathHref(id: JourneyId): string {
  return `/signup?path=${id}`;
}

/** The home page with that goal picked and what was typed for it back in the box. */
export function landingHomeHref(id: JourneyId): string {
  return `/?path=${id}`;
}

/** Text typed for another goal is an old search, so it goes. */
export function rememberLandingPath(id: JourneyId): void {
  if (readLandingPath() !== id) removeStorage(TEXT_KEY);
  writeStorage(KEY, id);
}

/** Survives the email confirmation round trip; cleared once the path is chosen. */
export function readLandingPath(): JourneyId | null {
  return parseLandingPath(readStorage(KEY));
}

export function rememberLandingSearch(id: JourneyId, text: string): void {
  rememberLandingPath(id);
  const value = text.trim();
  if (value) writeStorage(TEXT_KEY, value);
  else removeStorage(TEXT_KEY);
}

/** What was typed on the home page. With a goal, only what was typed for that goal. */
export function readLandingText(id?: JourneyId | null): string {
  if (id && readLandingPath() !== id) return "";
  return readStorage(TEXT_KEY) ?? "";
}

export function clearLandingPath(): void {
  removeStorage(KEY);
  removeStorage(TEXT_KEY);
}
