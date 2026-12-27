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
  if (value === 0) return "Ignore";
  if (value < 35) return "A little";
  if (value < 60) return "Some";
  return value < 85 ? "Important" : "Very important";
}

/** How a person moved. Positions start at 1, so a smaller one is higher. */
export function moveWords(before: number, after: number): string {
  if (after < before) return `Up ${before - after}`;
  return after > before ? `Down ${after - before}` : "Same";
}

/** The leave out entry that keeps this job title off the list, when one can be told. */
export function ruleLeavingOut(title: string, leaveOut: string[]): string | null {
  const value = title.toLowerCase();
  return leaveOut.find((rule) => rule && value.includes(rule.toLowerCase())) ?? null;
}
