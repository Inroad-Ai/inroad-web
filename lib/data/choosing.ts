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

/** The five places a slider can stand, each with what it does. `value` is what is saved. */
export const WEIGHT_STEPS: { value: number; meaning: string }[] = [
  { value: 0, meaning: "Does not change the order" },
  { value: 20, meaning: "Only settles close calls" },
  { value: 50, meaning: "Counts about as much as the rest" },
  { value: 70, meaning: "Moves people who fit this up" },
  { value: 90, meaning: "People who fit this come first" },
];

/** The step a saved value stands on, by the same limits as its word. */
export function stepOf(value: number): number {
  const word = weightWords(value);
  return WEIGHT_STEPS.findIndex((step) => weightWords(step.value) === word);
}

/** The value a step saves. Back on the step of the default, it is the default again. */
export const valueAt = (step: number, byDefault: number): number =>
  stepOf(byDefault) === step ? byDefault : (WEIGHT_STEPS[step]?.value ?? byDefault);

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
