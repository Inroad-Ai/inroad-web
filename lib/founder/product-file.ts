/** A file about the product: what may be added, and how it fills the short answers. */

import type { ProductSuggestion } from "@/lib/api-client/client";

import type { FirstProduct } from "./first-product";
import { MAX_CUSTOMER_TYPES } from "./product";
import { productName } from "./site-read";

export const PRODUCT_FILE_ACCEPT = ".pdf,.docx,.txt";
export const MAX_PRODUCT_FILE_BYTES = 5 * 1024 * 1024;

/** Why this file cannot be read, or null. The API checks again by content. */
export function productFileError(file: { name: string; size: number }): string | null {
  if (!/\.(pdf|docx|txt)$/i.test(file.name)) return "Add a PDF, DOCX or TXT file.";
  if (file.size > MAX_PRODUCT_FILE_BYTES) return "That file is over 5 MB. Add a smaller one.";
  if (file.size === 0) return "That file is empty.";
  return null;
}

/** The answers the file changes. Words the founder can see are kept; with a website
 * those fields are hidden and only prefilled, so the file's words are used. */
export function answersFromFile(
  answers: FirstProduct,
  found: ProductSuggestion,
  filename: string,
): Partial<FirstProduct> {
  const pick = (mine: string, theirs: string) =>
    answers.hasSite ? theirs || mine : mine.trim() || theirs;
  const typed = answers.buyers.filter((buyer) => buyer.trim());
  return {
    name: pick(answers.name, productName(found.name?.value)),
    oneLiner: pick(answers.oneLiner, (found.one_liner?.value ?? "").slice(0, 300)),
    kind: found.kind ?? answers.kind,
    buyers: typed.length
      ? typed
      : (found.segments ?? []).map((segment) => segment.name).slice(0, MAX_CUSTOMER_TYPES),
    file: {
      filename,
      description: found.description?.value ?? "",
      price: (found.price?.value ?? "").slice(0, 200),
      features: (found.features ?? []).map((item) => item.value.slice(0, 200)),
      worksWith: (found.works_with ?? []).map((item) => item.value.slice(0, 200)),
    },
  };
}
