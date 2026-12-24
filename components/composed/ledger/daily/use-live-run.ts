"use client";

import { useEffect, useState } from "react";

import { finishRun, foundAt, liveRuns, secondsDone, wakeRun } from "@/lib/ledger/live-run";
import type { LiveRun } from "@/lib/ledger/live-run";
import { RUN_LENGTH } from "@/lib/ledger/live-script";
import { useStore } from "@/lib/ledger/use-store";

import { usePipeline } from "../shell/PipelineContext";

const TICK = 500;

/** The run of this pipeline and how many seconds of it are done. Goes on after a reload. */
export function useLiveRun(): { run: LiveRun; seconds: number } {
  const { pipeline, data } = usePipeline();
  const run = useStore(liveRuns.of(pipeline));
  const [now, setNow] = useState(0);
  const running = run.status === "running";

  useEffect(() => {
    if (!running) return;
    wakeRun(pipeline, Date.now());
    const tick = () => {
      const time = Date.now();
      const current = liveRuns.of(pipeline).get();
      setNow(time);
      if (secondsDone(current, time) >= RUN_LENGTH) {
        const found = foundAt(pipeline, data.live.found, RUN_LENGTH, current.orders);
        finishRun(pipeline, found.filter((entry) => !entry.skippedBy).length);
      }
    };
    tick();
    const timer = window.setInterval(tick, TICK);
    return () => window.clearInterval(timer);
  }, [pipeline, data, running]);

  return { run, seconds: now ? secondsDone(run, now) : run.base };
}
