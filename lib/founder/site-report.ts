/** The website report: which of a buyer's questions the last read of the site could answer.
 * Only what the read found is reported; nothing is scored or guessed. */

import type { ProductSuggestion } from "@/lib/api-client/client";

export interface SiteAnswer {
  id: "what" | "who" | "price" | "customer";
  /** The fix, said as something to do. */
  title: string;
  /** Why a buyer looks for it, shown when the read did not find it. */
  why: string;
  /** What the site says, or null when the read found nothing. */
  value: string | null;
  url: string | null;
}

interface Sourced {
  value: string;
  url?: string | null;
}

const answer = (
  base: Pick<SiteAnswer, "id" | "title" | "why">,
  found: (Sourced | null | undefined)[],
): SiteAnswer => {
  const said = found.filter((item): item is Sourced => Boolean(item?.value?.trim()));
  return {
    ...base,
    value: said.length ? said.map((item) => item.value.trim()).join(", ") : null,
    url: said.find((item) => item.url)?.url ?? null,
  };
};

export function siteAnswers(found: ProductSuggestion): SiteAnswer[] {
  return [
    answer(
      {
        id: "what",
        title: "Say what you do in the first line",
        why: "A buyer decides in a few seconds whether to keep reading.",
      },
      [found.one_liner],
    ),
    answer(
      {
        id: "who",
        title: "Say who it is for",
        why: "Buyers look for their own kind of team or business.",
      },
      found.who_pays?.length
        ? found.who_pays
        : (found.segments ?? []).map((segment) => ({ value: segment.name, url: segment.url })),
    ),
    answer(
      {
        id: "price",
        title: "Show a price",
        why: "Buyers want to know whether they can afford it before they write to you.",
      },
      [found.price],
    ),
    answer(
      {
        id: "customer",
        title: "Name one customer",
        why: "Buyers look for who else already uses it.",
      },
      found.customers_named ?? [],
    ),
  ];
}

export const missingAnswers = (answers: SiteAnswer[]) => answers.filter((item) => !item.value);

const PHRASES: Record<SiteAnswer["id"], string> = {
  what: "what you do",
  who: "who it is for",
  price: "the price",
  customer: "a customer",
};

/** "Already good: ..." for the answers the read found; null when it found none. */
export function alreadyGood(answers: SiteAnswer[]): string | null {
  const found = answers.filter((item) => item.value).map((item) => PHRASES[item.id]);
  if (!found.length) return null;
  const last = found.pop();
  return `Already good: your site says ${found.length ? `${found.join(", ")} and ${last}` : last}.`;
}
