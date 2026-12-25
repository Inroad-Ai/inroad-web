"use client";

import { useCallback, useMemo } from "react";

import { useRouter } from "next/navigation";

import { INFO } from "@/lib/ledger/data";
import { startFirstDay } from "@/lib/ledger/first-day";
import { pageHref, setupHref } from "@/lib/ledger/routes";
import type { SetupStep } from "@/lib/ledger/routes";
import { startPipeline } from "@/lib/ledger/session";
import { finishLater } from "@/lib/ledger/setup-finish";
import { asksOwn } from "@/lib/ledger/setup-own-facts";
import { isRunning, runs } from "@/lib/ledger/setup-run";
import { nameFromSignUp } from "@/lib/ledger/setup-sign";
import type { PipelineKey } from "@/lib/ledger/types";

export const stepHref = (step: "start" | SetupStep, pipeline: PipelineKey | null, state = "") => {
  const query = new URLSearchParams();
  if (pipeline) query.set("pipeline", pipeline);
  if (state) query.set("state", state);
  const text = query.toString();
  return `${setupHref(step)}${text ? `?${text}` : ""}`;
};

/** Every way out of a setup screen. */
export function useSetupNav(pipeline: PipelineKey) {
  const router = useRouter();
  const go = useCallback(
    (step: SetupStep, state = "") => router.push(stepHref(step, pipeline, state)),
    [router, pipeline],
  );
  /** Drops the state from the address once the person has acted on it. */
  const settle = useCallback(
    (step: SetupStep) => router.replace(stepHref(step, pipeline)),
    [router, pipeline],
  );
  const goHome = useCallback(() => {
    const run = runs.of(pipeline).get();
    const running = isRunning(run, Date.now());
    nameFromSignUp(asksOwn(pipeline, run));
    startPipeline(pipeline, true);
    startFirstDay(pipeline);
    finishLater(pipeline);
    router.push(pageHref(pipeline, "home", running ? "run" : "first"));
  }, [router, pipeline]);
  return useMemo(
    () => ({ go, settle, goHome, info: INFO[pipeline] }),
    [go, settle, goHome, pipeline],
  );
}
