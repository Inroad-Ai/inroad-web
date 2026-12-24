"use client";

import { useEffect } from "react";

import { APPS } from "@/lib/ledger/connections-data";
import { answered, connectionStores } from "@/lib/ledger/connections-store";
import type { PipelineKey } from "@/lib/ledger/types";
import { showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

/** How long the other side takes to say yes in this version without a server. */
export const SLACK_WAIT = 20_000;

export function useWaitingApps(pipeline: PipelineKey) {
  const { links } = useStore(connectionStores.of(pipeline));
  useEffect(() => {
    const timers = APPS.flatMap((app) => {
      const since = links[app.name]?.waitingSince;
      if (!since) return [];
      return window.setTimeout(
        () => {
          answered(pipeline, app);
          showToast(`${app.name} is connected`);
        },
        Math.max(0, since + SLACK_WAIT - Date.now()),
      );
    });
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [links, pipeline]);
}
