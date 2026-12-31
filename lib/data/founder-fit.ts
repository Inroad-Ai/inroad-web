"use client";

import { useEffect, useState } from "react";

import {
  fetchFounderChecks,
  previewFounderChecks,
  saveFounderChecks,
  type ChecksPreview,
  type FounderCheck,
  type FounderChecks,
} from "@/lib/api-client/founder-fit";
import { requireAccessToken } from "@/lib/auth-native/browser";

import type { ProductRef } from "./founder";
import type { Reloadable } from "./types";
import { invalidate, useLive } from "./use-live";

const key = (productId: string) => `founder-checks:${productId}`;

export function useFounderChecks(target: ProductRef): Reloadable<FounderChecks> {
  return useLive(
    (token, signal) => fetchFounderChecks(target.goalId, target.productId, token, signal),
    key(target.productId),
  );
}

/** Saves the checks. The companies are rated again on their next read. */
export async function saveChecks(target: ProductRef, checks: FounderCheck[]): Promise<void> {
  await saveFounderChecks(target.goalId, target.productId, checks, await requireAccessToken());
  invalidate(key(target.productId));
  invalidate(`founder-search:${target.productId}`);
}

const PAUSE_MS = 400;

export type ChecksPreviewState = {
  preview?: ChecksPreview;
  error?: string;
  /** The rules are ahead of the answer on screen. */
  waiting: boolean;
};

/** The list as it would be with these checks, asked for after a short pause. Empty until the
 * first answer. `kept` is what it is compared with, so a save asks again. */
export function useChecksPreview(
  target: ProductRef,
  checks: FounderCheck[],
  kept: FounderCheck[],
): ChecksPreviewState {
  const { goalId, productId } = target;
  const [state, setState] = useState<{ preview?: ChecksPreview; error?: string; asked?: string }>(
    {},
  );
  const body = JSON.stringify(checks);
  const asked = `${body}:${JSON.stringify(kept)}`;

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const token = await requireAccessToken();
        const tried = JSON.parse(body) as FounderCheck[];
        const preview = await previewFounderChecks(
          goalId,
          productId,
          tried,
          token,
          controller.signal,
        );
        if (!controller.signal.aborted) setState({ preview, asked });
      } catch (caught) {
        if (controller.signal.aborted) return;
        // Saving still works without it.
        const error =
          caught instanceof Error ? caught.message : "We could not work out what changes.";
        setState((before) => ({ ...before, error, asked }));
      }
    }, PAUSE_MS);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [goalId, productId, body, asked]);

  const { asked: answered, ...answer } = state;
  return { ...answer, waiting: answered !== asked };
}
