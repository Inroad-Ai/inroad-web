/** Where a founder stands between giving a website and the first search. */

import type { ProductReadRun } from "@/lib/api-client/client";

import { checkForm, formFrom, isComplete } from "./product";
import type { FormErrors, FounderIntent, ProductForm } from "./product";
import { fillFromSite } from "./site-read";

export type FirstSearch =
  | { phase: "reading"; website: string }
  | { phase: "starting" }
  | { phase: "missing"; errors: FormErrors; form: ProductForm }
  /** The site did not open, or had too little on it to read. */
  | { phase: "unread"; website: string }
  /** The site was read, but the search after it did not start. */
  | { phase: "stopped"; error: string; form: ProductForm }
  | { phase: "none" };

export function firstSearch(
  saved: FounderIntent | null,
  latest: ProductReadRun | null,
  failed: string | null,
): FirstSearch {
  if (!saved || !latest || isComplete(saved)) return { phase: "none" };
  if (latest.status === "pending" || latest.status === "running") {
    return { phase: "reading", website: latest.website };
  }
  // A read can finish without a product: the pages did not open or were nearly empty.
  if (latest.status !== "completed" || !latest.product) {
    return { phase: "unread", website: latest.website };
  }
  const form = fillFromSite(formFrom(saved), latest.product, latest.website);
  if (failed) return { phase: "stopped", error: failed, form };
  const errors = checkForm(form);
  if (Object.keys(errors).length) return { phase: "missing", errors, form };
  return { phase: "starting" };
}
