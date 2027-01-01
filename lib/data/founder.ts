"use client";

import { useEffect, useRef, useState } from "react";

import {
  ApiError,
  createFounderProductRow,
  deleteFounderProductRow,
  fetchCustomerSearch,
  fetchFounderProductRow,
  fetchFounderProducts,
  fetchLatestCustomerSearch,
  fetchLatestProductRead,
  fetchSiteLook,
  saveFounderProductRow,
  startCustomerSearch,
  startMoreSearch,
  startProductRead,
  readProductFile,
  type FounderProductIntent,
  type FounderRun,
  type ProductReadRun,
  type SiteLook,
} from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import {
  formFrom,
  intentFrom,
  intentOf,
  isComplete,
  siteName,
  type FounderIntent,
} from "@/lib/founder/product";
import type { FirstProduct } from "@/lib/founder/first-product";
import { firstSearch, type FirstSearch } from "@/lib/founder/first-search";
import { companyKey, findCustomer } from "@/lib/founder/customers";
import { POLL_MS, searchPollMs } from "@/lib/founder/live";
import { splitRun, type SearchTask, type SplitRun } from "@/lib/founder/more";
import { sameProduct, type KnownProduct } from "@/lib/founder/same-product";
import { chooseProduct, useChosenProduct } from "@/lib/founder/selected-product";
import { fillFromSite } from "@/lib/founder/site-read";

import type { Reloadable } from "./types";
import { invalidate, useLive } from "./use-live";

/** Lost connections in a row before a running search is shown as an error. */
const MAX_FAILED_POLLS = 5;

const isRunning = (run: { status: string } | null) =>
  run?.status === "pending" || run?.status === "running";

/** One product of a founder goal. Searches, site reads and the brief are per product. */
export interface ProductRef {
  goalId: string;
  productId: string;
}

export interface FounderProductItem {
  id: string;
  intent: FounderIntent;
  briefRequestedAt: string | null;
}

export interface FounderProducts {
  items: FounderProductItem[];
  max: number;
}

const toApi = (intent: FounderIntent) => intent as unknown as FounderProductIntent;
const productsKey = (goalId: string) => `founder-products:${goalId}`;

export function useFounderProducts(goalId: string | null): Reloadable<FounderProducts> {
  return useLive(
    async (token, signal) => {
      const list = await fetchFounderProducts(goalId ?? "", token, signal);
      return {
        max: list.max_products,
        items: list.items.map((row) => ({
          id: row.id,
          intent: intentOf({ ...row.intent }),
          briefRequestedAt: row.brief_requested_at ?? null,
        })),
      };
    },
    productsKey(goalId ?? ""),
    Boolean(goalId),
  );
}

/** The goal's products and the one on screen: the founder's last pick, else the first. */
export function useProductChoice(goalId: string | null) {
  const list = useFounderProducts(goalId);
  const chosen = useChosenProduct(goalId);
  const items = list.status === "ready" ? list.data.items : [];
  const current = items.find((item) => item.id === chosen) ?? items[0] ?? null;
  return {
    list,
    items,
    current,
    max: list.status === "ready" ? list.data.max : 0,
    select: (productId: string) => {
      if (goalId) chooseProduct(goalId, productId);
    },
  };
}

/** The product's name, else what stands in for it until its site has been read. */
export function productName(
  intent: FounderIntent | null | undefined,
  until = "Your product",
): string {
  return intent?.product?.name?.trim() || until;
}

export function useFounderProduct(target: ProductRef): Reloadable<FounderIntent> {
  return useLive(async (token, signal) => {
    const row = await fetchFounderProductRow(target.goalId, target.productId, token, signal);
    return intentOf({ ...row.intent });
  }, `founder-product:${target.productId}`);
}

export async function saveFounderProduct(
  target: ProductRef,
  intent: FounderIntent,
): Promise<FounderIntent> {
  const row = await saveFounderProductRow(
    target.goalId,
    target.productId,
    toApi(intent),
    await requireAccessToken(),
  );
  invalidate(`founder-product:${target.productId}`);
  invalidate(productsKey(target.goalId));
  return intentOf({ ...row.intent });
}

/** The goal's first product: onboarding saves it on the goal, and listing makes it a product row. */
export async function firstProductOf(goalId: string): Promise<ProductRef | null> {
  const list = await fetchFounderProducts(goalId, await requireAccessToken());
  const first = list.items[0];
  return first ? { goalId, productId: first.id } : null;
}

/** Adds a product to the founder goal and puts it on screen. Returns its id. */
export async function addFounderProduct(goalId: string, intent: FounderIntent): Promise<string> {
  const row = await createFounderProductRow(goalId, toApi(intent), await requireAccessToken());
  chooseProduct(goalId, row.id);
  invalidate(productsKey(goalId));
  return row.id;
}

export interface ExistingProduct extends KnownProduct {
  target: ProductRef;
  /** It says enough about itself to be searched for again. */
  searchable: boolean;
}

/** The product the founder already has that these answers describe, or null. Asked before one
 * is added, since a second copy would read the site and search again. */
export async function findSameProduct(
  goalId: string,
  answers: FirstProduct,
): Promise<ExistingProduct | null> {
  const token = await requireAccessToken();
  const list = await fetchFounderProducts(goalId, token);
  const known = await Promise.all(
    list.items.map(async (row): Promise<ExistingProduct> => {
      const intent = intentOf({ ...row.intent });
      let website = intent.product?.website ?? null;
      if (!website && answers.hasSite) {
        // Until its site has been read, only the read knows which site a product is.
        website = await fetchLatestProductRead(goalId, row.id, token).then(
          (read) => read.website,
          () => null,
        );
      }
      return {
        target: { goalId, productId: row.id },
        name: productName(intent, website ? siteName(website) : undefined),
        website,
        searchable: isComplete(intent),
      };
    }),
  );
  return sameProduct(answers, known);
}

export async function removeFounderProduct(target: ProductRef): Promise<void> {
  await deleteFounderProductRow(target.goalId, target.productId, await requireAccessToken());
  invalidate(productsKey(target.goalId));
}

export async function startFounderSearch(
  target: ProductRef,
  task: SearchTask = "all",
): Promise<void> {
  const token = await requireAccessToken();
  if (task === "all") await startCustomerSearch(target.goalId, target.productId, token);
  else await startMoreSearch(target.goalId, target.productId, task, token);
  invalidate(`founder-search:${target.productId}`);
}

/** Reads the site when there is one, otherwise searches straight away. */
export async function startFirstWork(target: ProductRef, website: string | null): Promise<void> {
  if (website) await startReadMySite(target, website);
  else await startFounderSearch(target);
}

/** Which company an older address meant, from the search it was made from. Null when that search
 * is gone or holds no such number. */
export function useOlderCompany(
  target: ProductRef,
  runId: string | null,
  rank: string,
): Reloadable<string | null> {
  return useLive<string | null>(
    async (token, signal) => {
      if (!runId) return null;
      try {
        const run = await fetchCustomerSearch(
          target.goalId,
          target.productId,
          runId,
          token,
          signal,
        );
        const customer = findCustomer(run, rank, runId);
        return customer === "replaced" ? null : companyKey(customer);
      } catch (caught) {
        // Gone, or an address somebody mistyped: the page says so itself.
        if (caught instanceof ApiError && (caught.status === 404 || caught.status === 422)) {
          return null;
        }
        throw caught;
      }
    },
    `founder-older-company:${target.productId}:${runId ?? ""}:${rank}`,
  );
}

/** The product's newest search, followed until it ends. Null data means none was started yet.
 * Companies nobody read are apart in `couldFit`. */
export function useFounderSearch(target: ProductRef): Reloadable<SplitRun | null> {
  const running = useRef<SplitRun | null>(null);
  const failedPolls = useRef(0);

  const live = useLive<SplitRun | null>(async (token, signal) => {
    try {
      const run = splitRun(
        await fetchLatestCustomerSearch(target.goalId, target.productId, token, signal),
      );
      running.current = isRunning(run) ? run : null;
      failedPolls.current = 0;
      return run;
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 404) return null;
      // A short network problem must not look like a search that failed.
      failedPolls.current += 1;
      if (running.current && failedPolls.current < MAX_FAILED_POLLS) return { ...running.current };
      throw caught;
    }
  }, `founder-search:${target.productId}`);

  const run = live.status === "ready" ? live.data : null;
  const { reload } = live;
  useEffect(() => {
    if (!run || !isRunning(run)) return;
    const timer = setTimeout(reload, searchPollMs(run.created_at, Date.now()));
    return () => clearTimeout(timer);
  }, [run, reload]);

  return live;
}

export async function readFileAboutProduct(file: File) {
  return readProductFile(file, await requireAccessToken());
}

/** The first look at a site, a moment after it is typed. Null website: nothing to look at. */
export function useSiteLook(website: string | null): SiteLook | "looking" | null {
  const look = useLive(
    async (token, signal) => ({ website, look: await fetchSiteLook(website ?? "", token, signal) }),
    `founder-look:${website}`,
    website !== null,
  );
  if (!website || look.status === "error") return null;
  return look.status === "ready" && look.data.website === website ? look.data.look : "looking";
}

export async function startReadMySite(target: ProductRef, website: string): Promise<void> {
  await startProductRead(target.goalId, target.productId, website, await requireAccessToken());
  invalidate(`founder-read:${target.productId}`);
}

/** The product's newest read of the founder's site, followed until it ends. Null: none yet. */
export function useProductRead(target: ProductRef): Reloadable<ProductReadRun | null> {
  const live = useLive<ProductReadRun | null>(async (token, signal) => {
    try {
      return await fetchLatestProductRead(target.goalId, target.productId, token, signal);
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 404) return null;
      throw caught;
    }
  }, `founder-read:${target.productId}`);

  const read = live.status === "ready" ? live.data : null;
  const { reload } = live;
  useEffect(() => {
    if (!isRunning(read)) return;
    const timer = setTimeout(reload, POLL_MS);
    return () => clearTimeout(timer);
  }, [read, reload]);

  return live;
}

async function wasSearched(target: ProductRef): Promise<boolean> {
  try {
    await fetchLatestCustomerSearch(target.goalId, target.productId, await requireAccessToken());
    return true;
  } catch (caught) {
    if (caught instanceof ApiError && caught.status === 404) return false;
    throw caught;
  }
}

/** Products whose first search this page load already started, so Home and the side panel,
 * which both wait for the read, do not start it twice. */
const firstStarted = new Set<string>();
const firstFailed = new Map<string, string>();

/** After onboarding sent the founder's website: once the read is done, fills the
 * product from it and starts the first search, so the founder never meets an empty form. */
export function useFirstSearch(target: ProductRef): FirstSearch {
  const product = useFounderProduct(target);
  const read = useProductRead(target);
  const search = useFounderSearch(target);
  const failed = firstFailed.get(target.productId) ?? null;

  const saved = product.status === "ready" ? product.data : null;
  const latest = read.status === "ready" ? read.data : null;
  const noSearch = search.status === "ready" && search.data === null;
  const filled =
    saved && latest?.status === "completed" && latest.product
      ? fillFromSite(formFrom(saved), latest.product, latest.website)
      : null;
  const ready = noSearch && !failed && firstSearch(saved, latest, null).phase === "starting";

  useEffect(() => {
    if (!ready || !filled || firstStarted.has(target.productId)) return;
    firstStarted.add(target.productId);
    (async () => {
      try {
        // The server starts the search itself after a read. This is for one it could not start,
        // and for a read from before it did.
        if (await wasSearched(target)) {
          invalidate(`founder-product:${target.productId}`);
          invalidate(productsKey(target.goalId));
          invalidate(`founder-search:${target.productId}`);
          return;
        }
        await saveFounderProduct(target, intentFrom(filled));
        await startFounderSearch(target);
      } catch (caught) {
        firstFailed.set(
          target.productId,
          caught instanceof Error ? caught.message : "The search did not start.",
        );
        // Every screen waiting on this read shows what went wrong.
        invalidate(`founder-read:${target.productId}`);
      }
    })();
  }, [ready, filled, target]);

  return firstSearch(saved, latest, failed);
}
