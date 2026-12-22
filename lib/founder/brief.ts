"use client";

import { useCallback, useEffect, useState } from "react";

import {
  latestFounderBrief,
  readFounderBrief,
  startFounderBrief,
  type FounderBrief,
  type JobStep,
} from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import {
  productName,
  useProductChoice,
  type FounderProductItem,
  type ProductRef,
} from "@/lib/data/founder";
import { invalidate } from "@/lib/data/use-live";

const POLL_MS = 1_500;

export type BriefState =
  | { phase: "loading" }
  | { phase: "none" }
  | { phase: "other"; product: string }
  | { phase: "running"; steps: JobStep[] }
  | { phase: "failed" }
  | { phase: "done"; brief: FounderBrief };

/** A goal keeps one market brief, about the product it was last built for, else the first. */
export function briefProduct(items: FounderProductItem[]): FounderProductItem | null {
  const asked = items.filter((item) => item.briefRequestedAt);
  if (!asked.length) return items[0] ?? null;
  return asked.reduce((a, b) =>
    Date.parse(b.briefRequestedAt!) > Date.parse(a.briefRequestedAt!) ? b : a,
  );
}

/** The market brief for the product on screen: the latest one, or a new one on request.
 * A brief built for another product is not shown as this product's. */
export function useFounderBrief(target: ProductRef) {
  const { list, items } = useProductChoice(target.goalId);
  const owner = list.status === "ready" ? (briefProduct(items)?.id ?? null) : undefined;
  const other = owner && owner !== target.productId ? items.find((i) => i.id === owner) : null;
  const [state, setState] = useState<BriefState>({ phase: "loading" });

  useEffect(() => {
    if (owner === undefined) return;
    if (other) {
      setState({ phase: "other", product: productName(other.intent) });
      return;
    }
    let stop = false;
    void (async () => {
      try {
        const found = await latestFounderBrief(await requireAccessToken());
        if (stop) return;
        setState(found?.result ? { phase: "done", brief: found.result } : { phase: "none" });
      } catch {
        if (!stop) setState({ phase: "failed" });
      }
    })();
    return () => {
      stop = true;
    };
  }, [owner, other]);

  const build = useCallback(async () => {
    setState({ phase: "running", steps: [] });
    try {
      let job = await startFounderBrief(await requireAccessToken(), target.productId);
      invalidate(`founder-products:${target.goalId}`);
      while (job.status === "running" && job.job_id) {
        await new Promise((r) => setTimeout(r, POLL_MS));
        job = await readFounderBrief(job.job_id, await requireAccessToken());
        setState({ phase: "running", steps: job.steps ?? [] });
      }
      setState(job.result ? { phase: "done", brief: job.result } : { phase: "failed" });
    } catch {
      setState({ phase: "failed" });
    }
  }, [target.goalId, target.productId]);

  return { state, build };
}
