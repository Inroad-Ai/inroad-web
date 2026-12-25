"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { INFO } from "@/lib/ledger/data";
import { finishRun } from "@/lib/ledger/setup-finish";
import { EXAMPLE_FILE } from "@/lib/ledger/setup-seeds";
import {
  changeAndSearch,
  continueFrom,
  END,
  haltRun,
  hasRun,
  progressAt,
  resultRows,
  runs,
  startRun,
} from "@/lib/ledger/setup-run";
import type { Run } from "@/lib/ledger/setup-run";
import { patchSetup, setupStore } from "@/lib/ledger/setup-store";
import { HALTED, liveKind, liveSeed, NOTHING_AT } from "@/lib/ledger/setup-view";
import { ownerOf } from "@/lib/ledger/setup-words";
import type { PipelineKey } from "@/lib/ledger/types";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { useNow } from "../use-now";
import { useOnline } from "../use-online";
import { useSetupNav } from "../use-setup-nav";

/** The work as it stands this moment, and everything a person can do to it. */
export function useLive(pipeline: PipelineKey, state: string) {
  const saved = useStore(runs.of(pipeline));
  const online = useOnline();
  const { go, settle, goHome } = useSetupNav(pipeline);
  const shown = useMemo(() => liveSeed(pipeline, state), [pipeline, state]);
  const [adopted, setAdopted] = useState<typeof shown>(null);
  /** Taken over once: a second time would put the example back over what the person changed. */
  const seed = shown === adopted ? null : shown;
  const run = seed?.run ?? saved;
  const moving = !seed && hasRun(saved) && !saved.halt;
  const now = useNow(moving, 100);
  const raw = seed ? seed.at : progressAt(saved, now);
  const rows = useMemo(() => resultRows(pipeline, run), [pipeline, run]);
  const kind = seed ? seed.kind : liveKind(run, pipeline, raw, END);
  const at = kind === "none" ? Math.min(raw, NOTHING_AT) : raw;
  const working = !HALTED.includes(kind) && (at < END || kind === "slow");

  /** Turns a state opened by its address into real saved work, so that every control lasts. */
  const adopt = useCallback(() => {
    if (!seed) return;
    runs.of(pipeline).set({ ...seed.run, startedAt: Date.now() });
    patchSetup({ current: pipeline, text: seed.run.text, picked: pipeline });
    setAdopted(seed);
  }, [seed, pipeline]);
  const act = useCallback(
    (change: () => void) => {
      adopt();
      change();
      if (seed) settle("live");
    },
    [adopt, seed, settle],
  );

  useEffect(() => {
    if (seed) return;
    if (!hasRun(runs.of(pipeline).get()))
      startRun(pipeline, {
        text: INFO[pipeline].example,
        file: pipeline === "job" ? EXAMPLE_FILE : "",
        gate: "",
      });
    else if (setupStore.get().current !== pipeline) patchSetup({ current: pipeline });
  }, [seed, pipeline]);
  useEffect(() => {
    if (seed) return;
    const store = runs.of(pipeline);
    const run = store.get();
    if (!online && !run.halt && progressAt(run, Date.now()) < END)
      store.set(haltRun(run, "offline", Date.now()));
    if (online && run.halt?.why === "offline")
      store.set(continueFrom(run, run.halt.at, Date.now()));
  }, [online, seed, pipeline]);
  const done = !seed && at >= END;
  useEffect(() => {
    if (done) finishRun(pipeline, Date.now());
  }, [done, pipeline, saved]);

  const patch = (part: Partial<Run>, from?: number) =>
    act(() => {
      const before = resultRows(pipeline, runs.of(pipeline).get()).join();
      const undo = changeAndSearch(pipeline, { enough: false, ...part }, from);
      const same = before === resultRows(pipeline, runs.of(pipeline).get()).join();
      showToast(
        same
          ? "Saved. We looked again and the same results fit best"
          : "Changed. The results below are updated",
        undo,
      );
    });
  const goOn = (part: Partial<Run> = {}, from?: number) =>
    act(() => {
      const store = runs.of(pipeline);
      store.set((now) =>
        continueFrom({ ...now, ...part }, from ?? now.halt?.at ?? now.base, Date.now()),
      );
    });

  return {
    pipeline,
    run,
    rows,
    kind,
    at,
    done: at >= END && kind !== "slow" && !HALTED.includes(kind),
    working,
    act,
    patch,
    goOn,
    stop: () => act(() => runs.of(pipeline).set((now) => haltRun(now, "stopped", Date.now()))),
    changeRequest: () => {
      adopt();
      if (ownerOf(setupStore.get()) !== pipeline)
        patchSetup({ text: run.text, picked: pipeline, file: null });
      go("say");
    },
    read: () => {
      adopt();
      finishRun(pipeline, Date.now());
      go("first");
    },
    readLater: () => {
      adopt();
      goHome();
    },
    settle: () => act(() => undefined),
  };
}
export type Live = ReturnType<typeof useLive>;
