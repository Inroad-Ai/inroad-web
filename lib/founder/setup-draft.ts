/** What a founder typed in setup, kept in this browser until the pipeline is created. */

import { z } from "zod";

import { readStorage, removeStorage, writeStorage } from "@/lib/browser-storage";

import type { FirstProduct } from "./first-product";

const kind = z.enum(["company", "place", "community", "person"]);

const answers = z.object({
  hasSite: z.boolean(),
  website: z.string(),
  name: z.string(),
  oneLiner: z.string(),
  buyers: z.array(z.string()),
  buyerKinds: z.record(z.string(), kind),
  kind: z.enum(["software", "physical", "service"]),
  scope: z.enum(["worldwide", "countries", "cities"]),
  countries: z.array(z.string()),
  cities: z.array(z.string()),
  file: z
    .object({
      filename: z.string(),
      description: z.string(),
      price: z.string(),
      features: z.array(z.string()),
      worksWith: z.array(z.string()),
    })
    .optional(),
});

// Per user, so a second account in the same browser never sees the first one's words.
const key = (userId: string) => `inroad:founder-setup:${userId}`;

export function parseSetupAnswers(raw: string | null): FirstProduct | null {
  if (!raw) return null;
  try {
    const parsed = answers.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    // Not JSON: treated as nothing kept.
    return null;
  }
}

export const readSetupAnswers = (userId: string) => parseSetupAnswers(readStorage(key(userId)));

/** True only when the words were really kept, so "Saved" is never shown falsely. */
export function writeSetupAnswers(userId: string, value: FirstProduct): boolean {
  const text = JSON.stringify(value);
  writeStorage(key(userId), text);
  return readStorage(key(userId)) === text;
}

export const clearSetupAnswers = (userId: string) => removeStorage(key(userId));
