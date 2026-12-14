"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import { ensureValidAccessToken } from "@/lib/auth-native/browser";
import { followLatestMatchRun, isMatchRunActive } from "@/lib/match-scan";

export type MatchResearchProgress = {
  active: boolean;
  done: number;
  total: number;
  /** Counts up each time another company's research lands while this page is open. */
  landed: number;
};

const IDLE: MatchResearchProgress = { active: false, done: 0, total: 0, landed: 0 };

/** Follows the newest match run for the whole dashboard, so the header can say
 * that companies are being researched and when each one is done. A run that was
 * already finished when the page opened reports nothing. */
export function useMatchResearchProgress(): MatchResearchProgress {
  const [progress, setProgress] = useState<MatchResearchProgress>(IDLE);
  const pathname = usePathname();

  useEffect(() => {
    const controller = new AbortController();
    let seen = -1;

    async function follow() {
      const token = await ensureValidAccessToken();
      if (!token) return;
      await followLatestMatchRun(token, {
        signal: controller.signal,
        onPoll: (run) => {
          const total = run.matched_company_ids.length;
          const done = run.researched_company_ids.length;
          const active = isMatchRunActive(run.status) && total > 0;
          const gained = seen >= 0 && done > seen ? done - seen : 0;
          seen = done;
          setProgress((before) => ({
            active,
            done,
            total,
            landed: before.landed + gained,
          }));
        },
      });
    }

    follow().catch(() => {
      // No run yet, or a lost poll: the header just shows nothing.
    });
    return () => controller.abort();
  }, [pathname]);

  return progress;
}
