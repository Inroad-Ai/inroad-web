"use client";

import { firstProduct, wantedIntent, type FirstProduct } from "@/lib/founder/first-product";
import { chooseProduct } from "@/lib/founder/selected-product";

import {
  addFounderProduct,
  findSameProduct,
  firstProductOf,
  saveFounderProduct,
  startReadMySite,
  type ExistingProduct,
  type ProductRef,
} from "./founder";
import type { Reloadable } from "./types";
import { useLive } from "./use-live";

/** Which of these websites the founder already has as a product, in any of their pipelines. */
export function useKnownSites(
  goalIds: string[],
  sites: string[],
): Reloadable<Map<string, ExistingProduct>> {
  return useLive(async () => {
    const known = new Map<string, ExistingProduct>();
    for (const site of sites) {
      const answers = { ...firstProduct("", null), website: site };
      for (const goalId of goalIds) {
        const same = await findSameProduct(goalId, answers);
        if (same) {
          known.set(site, same);
          break;
        }
      }
    }
    return known;
  }, `founder-known:${goalIds.join()}:${sites.join()}`);
}

/** Adds one product for each website to a new pipeline and starts reading them. The server
 * searches for each one as soon as its site is read. `done` keeps what already worked, so
 * trying again after a failure never adds a product twice. `into` a pipeline that is in use,
 * every website becomes a new product: its first one is the founder's, never an empty one. */
export async function startProducts(
  goalId: string,
  sites: string[],
  who: FirstProduct,
  done: Map<string, ProductRef>,
  inUse = false,
): Promise<void> {
  for (const [index, site] of sites.entries()) {
    if (done.has(site)) continue;
    const wanted = wantedIntent(who);
    // A new pipeline already comes with one empty product.
    const empty = index === 0 && !inUse ? await firstProductOf(goalId) : null;
    if (empty) await saveFounderProduct(empty, wanted);
    const target =
      empty ??
      ({ goalId, productId: await addFounderProduct(goalId, wanted) } satisfies ProductRef);
    await startReadMySite(target, site);
    done.set(site, target);
  }
  const first = done.get(sites[0]);
  if (first) chooseProduct(goalId, first.productId);
}
