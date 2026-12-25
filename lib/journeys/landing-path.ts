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

export function rememberLandingPath(id: JourneyId): void {
  writeStorage(KEY, id);
}

/** Survives the email confirmation round trip; cleared once the path is chosen. */
export function readLandingPath(): JourneyId | null {
  return parseLandingPath(readStorage(KEY));
}

export function rememberLandingText(text: string): void {
  const value = text.trim();
  if (value) writeStorage(TEXT_KEY, value);
  else removeStorage(TEXT_KEY);
}

export function readLandingText(): string {
  return readStorage(TEXT_KEY) ?? "";
}

export function clearLandingPath(): void {
  removeStorage(KEY);
  removeStorage(TEXT_KEY);
}
