"use client";

import { useEffect, useState } from "react";

import { ApiError, fetchCompany, getLatestMatchRun, startMatchRun } from "@/lib/api-client/client";
import { ensureValidAccessToken } from "@/lib/auth-native/browser";
import { companyDisplayName } from "@/lib/company-brief";
import { followMatchRun, isFirstRunReady } from "@/lib/match-scan";

const MAX_SHOWN_MATCHES = 5;

export interface MatchedCompany {
  id: string;
  name: string;
  domain: string;
  logoUrl: string | null;
  roleTitle: string | null;
}

export type FirstMatchScan =
  | { status: "searching"; startedAt: number; stage?: string; found?: number }
  | { status: "matched"; total: number; companies: MatchedCompany[] }
  | { status: "empty"; notes: string[]; suggestions: string[] }
  | { status: "timedOut" }
  | { status: "failed"; message: string };

// A scan started when the profile was saved is followed, not repeated: starting
// another after the first finished would search (and spend) twice.
const RECENT_SCAN_MS = 15 * 60 * 1000;

async function runToFollow(token: string, signal: AbortSignal, startNew: boolean) {
  if (startNew) return startMatchRun(token, signal);
  try {
    const latest = await getLatestMatchRun(token, signal);
    const recent = Date.now() - Date.parse(latest.created_at) < RECENT_SCAN_MS;
    if (recent && latest.status !== "failed") return latest;
  } catch {
    // No earlier scan: start one below.
  }
  return startMatchRun(token, signal);
}

async function loadMatches(ids: string[], token: string, signal: AbortSignal) {
  const results = await Promise.allSettled(
    ids.slice(0, MAX_SHOWN_MATCHES).map((id) => fetchCompany(id, token, signal)),
  );
  return results.flatMap((result): MatchedCompany[] =>
    result.status === "fulfilled"
      ? [
          {
            id: result.value.id,
            name: companyDisplayName(result.value),
            domain: result.value.domain,
            logoUrl: result.value.logo_url,
            roleTitle: result.value.matched_role_title,
          },
        ]
      : [],
  );
}

/** Starts the profile match scan once the profile is saved and follows it
 * until the first matches are saved; their research carries on in the
 * background and the Companies page shows it landing. */
export function useFirstMatchScan(): { scan: FirstMatchScan; retry: () => void } {
  const [scan, setScan] = useState<FirstMatchScan>(() => ({
    status: "searching",
    startedAt: Date.now(),
  }));
  // Bumped by "Try again": the next run is a new search, not the finished one.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // startMatchRun reuses a run already in flight, so React's development
    // double-invoke attaches to the same scan rather than starting a second one.
    const controller = new AbortController();
    const { signal } = controller;

    async function run(): Promise<FirstMatchScan> {
      const token = await ensureValidAccessToken();
      if (!token)
        return { status: "failed", message: "Your session expired. Sign in again to run this." };

      const started = await runToFollow(token, signal, attempt > 0);
      let firstMatchAt: number | null = null;
      const result = await followMatchRun(started.id, token, {
        signal,
        until: (run) => {
          if (firstMatchAt === null && run.matched_company_ids.length > 0) {
            firstMatchAt = Date.now();
          }
          return isFirstRunReady(run, firstMatchAt, Date.now());
        },
        onPoll: (run) =>
          setScan((current) =>
            current.status === "searching"
              ? { ...current, stage: run.stage, found: run.matched_company_ids.length }
              : current,
          ),
      });
      if (!result) return { status: "timedOut" };
      const ids = result.matched_company_ids;
      if (result.status === "failed" && ids.length === 0) {
        return { status: "failed", message: result.error ?? "The match scan could not complete." };
      }
      if (ids.length === 0)
        return {
          status: "empty",
          notes: result.notes ?? [],
          suggestions: result.suggestions ?? [],
        };
      return {
        status: "matched",
        total: ids.length,
        companies: await loadMatches(ids, token, signal),
      };
    }

    run()
      .then((result) => {
        if (!signal.aborted) setScan(result);
      })
      .catch((error: unknown) => {
        if (signal.aborted) return;
        setScan({
          status: "failed",
          message:
            error instanceof ApiError
              ? error.message
              : "Something went wrong before the match could start.",
        });
      });

    return () => controller.abort();
    // attempt is the only trigger; the rest is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  function retry() {
    setScan({ status: "searching", startedAt: Date.now() });
    setAttempt((value) => value + 1);
  }

  return { scan, retry };
}
