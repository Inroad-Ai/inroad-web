"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { fetchResearchStatus, startResearchBatch } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";

import { invalidate } from "./use-live";

export type RefreshState = "idle" | "running" | "done" | "failed";

const POLL_MS = 3000;
const GIVE_UP_MS = 5 * 60_000;

/** Researches one company again through the API worker and follows it to the end. */
export function useResearchRefresh(domain: string) {
  const [state, setState] = useState<RefreshState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const start = useCallback(async () => {
    setState("running");
    const startedAt = Date.now();
    try {
      const token = await requireAccessToken();
      await startResearchBatch([domain], token);
      const poll = async () => {
        try {
          const status = await fetchResearchStatus(domain, token);
          if (status === "complete") {
            invalidate("compan");
            setState("done");
            return;
          }
          if (status === "failed" || Date.now() - startedAt > GIVE_UP_MS) {
            setState("failed");
            return;
          }
        } catch {
          setState("failed");
          return;
        }
        timer.current = setTimeout(poll, POLL_MS);
      };
      timer.current = setTimeout(poll, POLL_MS);
    } catch {
      setState("failed");
    }
  }, [domain]);

  return { state, start };
}
