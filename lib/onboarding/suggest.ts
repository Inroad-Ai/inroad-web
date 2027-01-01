/** Suggestions offered under a question. Fixed ones stand in when nothing better is known;
 * the rest come only from what the person or the lookup already said, or from the API. */

import type { PrefillRow } from "@/lib/api-client/pending-paths";
import type { components } from "@/lib/api-client/schema";

export interface Suggestion {
  text: string;
  reason?: string;
}

export type SuggestField =
  "about" | "goal" | "who" | "why" | "job_titles" | "industry" | "buyers" | "product";

export type SuggestBody = components["schemas"]["SuggestIn"];
type RemoteSuggestion = components["schemas"]["Suggestion"];

export const MAX_SUGGESTIONS = 4;

/** A reason sits beside its suggestion on one line, so a long one is left out. */
export const MAX_REASON = 32;

/** How long typing must pause before the API is asked. */
export const SUGGEST_DELAY_MS = 600;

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
  // Once "who" has words, the fixed starts no longer fit it.
  if (field === "who" && context.who?.trim()) return [];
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

/** What the step 4 screens need to ask for suggestions: the person's two answers. */
export interface SuggestContext {
  token: string | null;
  about: string;
  goal: string;
}

/** The fields asked for once when their screen opens; the rest only after typing pauses.
 * "who" is one of them so that someone who already said who they want to meet in "In your
 * own words" is offered it, instead of the fixed starts. */
export const ASKED_ON_OPEN: readonly SuggestField[] = [
  "job_titles",
  "industry",
  "buyers",
  "product",
  "who",
];

const LIMITS = { about: 500, goal: 500, who: 200, product: 300 } as const;

/** What to send for a field, cut to the API's limits. Null when there is nothing to ask yet:
 * reasons to meet someone need to know who, and a product or its buyers need some words
 * to go on. */
export function suggestBody(
  field: SuggestField,
  context: { about?: string; goal?: string; who?: string; product?: string },
): SuggestBody | null {
  const cut = (key: keyof typeof LIMITS) => (context[key] ?? "").trim().slice(0, LIMITS[key]);
  if (field === "why" && !cut("who")) return null;
  const said = Boolean(cut("about") || cut("goal"));
  if (field === "product" && !said) return null;
  if (field === "buyers" && !said && !cut("product")) return null;
  return {
    field,
    about: cut("about"),
    goal: cut("goal"),
    who: cut("who"),
    product: cut("product"),
  };
}

/** The API's answer as chips: trimmed, no blanks or repeats, at most four. */
export function cleanSuggestions(items: readonly RemoteSuggestion[]): Suggestion[] {
  const out: Suggestion[] = [];
  for (const item of items) {
    const text = item.text.replace(/\s+/g, " ").trim();
    if (!text || out.some((each) => folded(each.text) === folded(text))) continue;
    const reason = item.reason?.replace(/\s+/g, " ").trim();
    out.push(reason && reason.length <= MAX_REASON ? { text, reason } : { text });
    if (out.length === MAX_SUGGESTIONS) break;
  }
  return out;
}

/** What to show under a question: the API's suggestions when it gave any still unused,
 * otherwise the fixed ones. `first` (such as an industry read from their answers) leads
 * either way. Never what is already typed or picked, and at most four. */
export function shownSuggestions(input: {
  remote: readonly Suggestion[] | null;
  fallback: readonly Suggestion[];
  taken: string | readonly string[];
  first?: readonly Suggestion[];
}): Suggestion[] {
  const fresh = unused(input.remote ?? [], input.taken);
  const chosen = fresh.length ? fresh : unused(input.fallback, input.taken);
  const out: Suggestion[] = [];
  for (const item of [...unused(input.first ?? [], input.taken), ...chosen]) {
    if (!out.some((each) => folded(each.text) === folded(item.text))) out.push(item);
  }
  return out.slice(0, MAX_SUGGESTIONS);
}

export interface SuggestCaller {
  /** Asks after `delayMs`. A newer ask cancels the one waiting and aborts the one running. */
  ask(
    fetchItems: (signal: AbortSignal) => Promise<readonly RemoteSuggestion[]>,
    delayMs: number,
  ): void;
  /** Cancels whatever is waiting or running. True when there was something to cancel. */
  stop(): boolean;
}

/** One question's calls: only the latest answer is kept, and a failure reads as no
 * suggestions, so the fixed ones show and no error does. */
export function suggestCaller(onItems: (items: Suggestion[]) => void): SuggestCaller {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let running: AbortController | null = null;

  function stop(): boolean {
    const busy = timer !== undefined || running !== null;
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
    running?.abort();
    running = null;
    return busy;
  }

  return {
    ask(fetchItems, delayMs) {
      stop();
      timer = setTimeout(() => {
        timer = undefined;
        const own = new AbortController();
        running = own;
        const settle = (items: Suggestion[]) => {
          if (own.signal.aborted) return;
          running = null;
          onItems(items);
        };
        fetchItems(own.signal).then(
          (items) => settle(cleanSuggestions(items)),
          () => settle([]),
        );
      }, delayMs);
    },
    stop,
  };
}
