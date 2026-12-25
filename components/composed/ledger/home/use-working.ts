"use client";

import { useEffect, useState } from "react";

import { isNewAccount } from "@/lib/ledger/account";
import { INFO } from "@/lib/ledger/data";
import { liveRuns, secondsDone, startShown } from "@/lib/ledger/live-run";
import { RUN_LENGTH } from "@/lib/ledger/live-script";
import { settingsStores } from "@/lib/ledger/settings-store";
import { finishLater } from "@/lib/ledger/setup-finish";
import { isRunning, runs } from "@/lib/ledger/setup-run";
import { useStore } from "@/lib/ledger/use-store";

import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";

const LOOK_AGAIN = 1000;

interface Going {
  setup: boolean;
  live: boolean;
}

/** What InRoad does at this moment. A new account only shows work that really runs. */
export function useWorking() {
  const { pipeline, data } = usePipeline();
  const fresh = isNewAccount(useWork());
  const live = useStore(liveRuns.of(pipeline));
  const run = useStore(runs.of(pipeline));
  const { city } = useStore(settingsStores.of("find"));
  const [going, setGoing] = useState<Going | null>(null);

  useEffect(() => {
    if (!fresh) return;
    finishLater(pipeline);
    let timer = 0;
    const look = () => {
      const now = Date.now();
      const next = {
        setup: isRunning(run, now),
        live: live.status === "running" && secondsDone(live, now) < RUN_LENGTH,
      };
      setGoing(next);
      if (next.setup || next.live) timer = window.setTimeout(look, LOOK_AGAIN);
    };
    timer = window.setTimeout(look, 0);
    return () => window.clearTimeout(timer);
  }, [pipeline, fresh, live, run]);

  if (!fresh) return { writing: false, working: data.working };
  return {
    writing: going?.setup ?? null,
    working: [
      ...(going?.setup
        ? [
            {
              title: `Writing your first ${INFO[pipeline].draftWord}`,
              detail: "It waits for your yes",
            },
          ]
        : []),
      ...(going?.live
        ? [{ title: data.live.title, detail: `Since ${startShown(live, city)}` }]
        : []),
    ],
  };
}
