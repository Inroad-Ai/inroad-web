/** The meet people part of How we choose. */

import type { Weights } from "@/lib/api-client/meet-people";

export const WEIGHT_FIELDS: { key: keyof Weights; label: string }[] = [
  { key: "role", label: "Their role" },
  { key: "field", label: "Their field" },
  { key: "place", label: "Where they are" },
  { key: "subject", label: "Why you want to meet them" },
  { key: "open_to_talk", label: "Says they are open to talk" },
  { key: "can_help", label: "You can help them" },
];

export const MAX_LEAVE_OUT = 20;

export const sameWeights = (a: Weights, b: Weights): boolean =>
  WEIGHT_FIELDS.every(({ key }) => a[key] === b[key]);

export function weightWords(value: number): string {
  if (value === 0) return "Does not matter";
  if (value < 35) return "A little";
  return value < 70 ? "Matters" : "Matters a lot";
}
