"use client";

import { useEffect, useState } from "react";

import { waitingOnes } from "@/lib/ledger/live-limits";
import {
  finishRun,
  foundAt,
  liveRuns,
  secondsDone,
  startShown,
  wakeRun,
} from "@/lib/ledger/live-run";
import type { LiveRun } from "@/lib/ledger/live-run";
import { RUN_LENGTH } from "@/lib/ledger/live-script";
import { settingsStores } from "@/lib/ledger/settings-store";
import { useStore } from "@/lib/ledger/use-store";

import { usePipeline } from "../shell/PipelineContext";

const TICK = 500;

/** The run of this pipeline and how many seconds of it are done. Goes on after a reload. */
export function useLiveRun(): { run: LiveRun; seconds: number } {
  const { pipeline, data } = usePipeline();
  const run = useStore(liveRuns.of(pipeline));
  const { city } = useStore(settingsStores.of("find"));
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
        const fit = found.filter((entry) => !entry.skippedBy).length;
        const { dailyLimit } = settingsStores.of(pipeline).get();
        finishRun(pipeline, fit, waitingOnes(found, dailyLimit).size);
      }
    };
    tick();
    const timer = window.setInterval(tick, TICK);
    return () => window.clearInterval(timer);
  }, [pipeline, data, running]);

  return {
    run: { ...run, startedAt: startShown(run, city) },
    seconds: now ? secondsDone(run, now) : run.base,
  };
}
