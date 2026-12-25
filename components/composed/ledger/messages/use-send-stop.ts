"use client";

import { useState } from "react";

import { connectionStores } from "@/lib/ledger/connections-store";
import { settingsStores } from "@/lib/ledger/settings-store";
import { useStore } from "@/lib/ledger/use-store";
import { workStore } from "@/lib/ledger/work";
import { answerStores } from "@/lib/ledger/work-reply";
import { sendStop } from "@/lib/ledger/work-send";
import type { Receiver, SendStop } from "@/lib/ledger/work-send";

import { usePipeline } from "../shell/PipelineContext";

/**
 * Asks before anything leaves. The reason shows after the person pressed Send, or at once when a
 * planned message can no longer go. It goes away by itself when the cause is gone.
 */
export function useSendStop(receiver: Receiver, planned: string) {
  const { pipeline } = usePipeline();
  const settings = useStore(settingsStores.of(pipeline));
  const connections = useStore(connectionStores.of(pipeline));
  const work = useStore(workStore(pipeline));
  const answers = useStore(answerStores.of(pipeline));
  const [tried, setTried] = useState<string | null>(null);
  const state = { settings, connections, work, answers };

  const mayGo = (sendAt = "") => {
    const free = !sendStop(state, receiver, sendAt);
    setTried(free ? null : sendAt);
    return free;
  };
  const shown = (): SendStop | null => {
    if (tried !== null) return sendStop(state, receiver, tried);
    const later = planned ? sendStop(state, receiver, planned) : null;
    return later?.kind === "limit" ? null : later;
  };
  return { stop: shown(), mayGo };
}
