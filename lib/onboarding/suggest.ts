/** Suggestions offered under a question. Fixed ones stand in when nothing better is known;
 * the rest come only from what the person or the lookup already said. */

import type { PrefillRow } from "@/lib/api-client/pending-paths";

export interface Suggestion {
  text: string;
  reason?: string;
}

export type SuggestField = "about" | "goal" | "who" | "why" | "job_titles" | "industry";

export const MAX_SUGGESTIONS = 4;

const FIXED: Partial<Record<SuggestField, string[]>> = {
  goal: [
    "A new job in my field",
    "First customers for my product",
    "People in my field to learn from",
    "Understand an industry before I move",
  ],
  who: ["Founders in my field", "Hiring managers in my field", "People who do the job I want"],
  why: [
    "Ask how they got there",
    "Get advice on my next step",
    "Learn how they hire",
    "Get feedback on my work",
  ],
};

const FROM_PROFILE = "from your profile";

export function fallbackSuggestions(
  field: SuggestField,
  context: { rows?: readonly Pick<PrefillRow, "key" | "value">[]; who?: string } = {},
): Suggestion[] {
  const value = (key: PrefillRow["key"]) =>
    context.rows?.find((row) => row.key === key)?.value?.trim() ?? "";
  if (field === "about") {
    const role = value("role");
    const company = value("company");
    if (!role) return [];
    return [{ text: company ? `${role} at ${company}` : role, reason: FROM_PROFILE }];
  }
  if (field === "job_titles") {
    const role = value("role");
    return role ? [{ text: role, reason: FROM_PROFILE }] : [];
  }
  if (field === "why" && !context.who?.trim()) return [];
  return (FIXED[field] ?? []).slice(0, MAX_SUGGESTIONS).map((text) => ({ text }));
}

const folded = (text: string) => text.trim().toLowerCase();

/** The suggestion added to what is typed. It never replaces it. */
export function addToText(current: string, text: string): string {
  const typed = current.trimEnd();
  const added = text.trim();
  if (!added) return current;
  if (!typed.trim()) return added;
  if (folded(typed).includes(folded(added))) return current;
  const joiner = /[.!?;:,]$/.test(typed) ? " " : ". ";
  return `${typed}${joiner}${added}`;
}

/** Suggestions not already in the text or the picked list. */
export function unused(items: readonly Suggestion[], taken: string | readonly string[]) {
  const have = typeof taken === "string" ? [folded(taken)] : taken.map((entry) => folded(entry));
  return items.filter((item) => {
    const text = folded(item.text);
    return !have.some((entry) =>
      typeof taken === "string" ? entry.includes(text) : entry === text,
    );
  });
}
