"use client";

import { useEffect, useRef, useState } from "react";

import { ApiError, listMatchRuns, startMatchRun } from "@/lib/api-client/client";
import { ensureValidAccessToken } from "@/lib/auth-native/browser";
import { followMatchRun, isMatchRunActive } from "@/lib/match-scan";

import {
  activeRunIds,
  fromResult,
  isMissingProfile,
  mergeRuns,
  runFromResult,
  type MatchRun,
} from "./match-run";

export type { MatchRun };

const HISTORY_LIMIT = 20;

function failedRun(error: string, needsProfile = false): MatchRun {
  return {
    id: `local-${Date.now()}`,
    status: "failed",
    startedAt: Date.now(),
    error,
    matchedCompanyIds: [],
    timedOut: false,
    checked: 0,
    leftOut: [],
    notes: [],
    suggestions: [],
    needsProfile,
  };
}

/** Starts profile match scans and follows each until it settles or the poll
 * budget runs out, newest first. On mount it loads the server's recent scans,
 * so leaving the page and coming back keeps the list, and it picks up any
 * scan that is still running. */
export function useMatchScans() {
  const [matchBusy, setMatchBusy] = useState(false);
  const [matchRuns, setMatchRuns] = useState<MatchRun[]>([]);
  const runsRef = useRef<MatchRun[]>([]);
  runsRef.current = matchRuns;
  const abortRef = useRef<AbortController | null>(null);

  function settleMatch(runId: string, update: Partial<MatchRun>) {
    setMatchRuns((previous) =>
      previous.map((run) => (run.id === runId ? { ...run, ...update } : run)),
    );
  }

  async function followMatch(runId: string, token: string) {
    const signal = abortRef.current?.signal;
    try {
      const settled = await followMatchRun(runId, token, {
        signal,
        onPoll: (result) => settleMatch(runId, fromResult(result)),
      });
      if (!settled) settleMatch(runId, { timedOut: true });
    } catch (error) {
      if (signal?.aborted) return;
      settleMatch(runId, {
        status: "failed",
        error: error instanceof ApiError ? error.message : "Lost track of this run's progress.",
      });
    }
  }

  // followMatch reads only refs and a state setter, so the effect need not re-run when it changes.
  const followMatchRef = useRef(followMatch);
  followMatchRef.current = followMatch;

  useEffect(() => {
    const controller = new AbortController();
    abortRef.current = controller;

    async function hydrate() {
      try {
        const token = await ensureValidAccessToken();
        if (!token) return;
        const history = (await listMatchRuns(token, HISTORY_LIMIT, controller.signal)).map(
          runFromResult,
        );
        if (controller.signal.aborted) return;
        const resume = activeRunIds(history, runsRef.current);
        setMatchRuns((previous) => mergeRuns(previous, history));
        for (const runId of resume) void followMatchRef.current(runId, token);
      } catch {
        // History is a convenience: without it the page still starts and shows new scans.
      }
    }

    void hydrate();
    return () => controller.abort();
  }, []);

  async function retryMatchPoll(runId: string) {
    settleMatch(runId, { timedOut: false });
    const token = await ensureValidAccessToken();
    if (!token) {
      settleMatch(runId, {
        status: "failed",
        error: "Your session expired. Sign in again to check this.",
      });
      return;
    }
    void followMatch(runId, token);
  }

  async function runMatch() {
    setMatchBusy(true);
    try {
      const token = await ensureValidAccessToken();
      if (!token) {
        setMatchRuns((previous) => [
          failedRun("Your session expired. Sign in again to run this."),
          ...previous,
        ]);
        return;
      }
      const initial = await startMatchRun(token);
      setMatchRuns((previous) => [
        {
          id: initial.id,
          status: initial.status,
          startedAt: Date.now(),
          error: initial.error,
          matchedCompanyIds: [],
          timedOut: false,
          checked: 0,
          leftOut: [],
          notes: [],
          suggestions: [],
        },
        ...previous,
      ]);
      void followMatch(initial.id, token);
    } catch (error) {
      setMatchRuns((previous) => [
        failedRun(
          error instanceof ApiError
            ? error.message
            : "Something went wrong before the match could start.",
          isMissingProfile(error),
        ),
        ...previous,
      ]);
    } finally {
      setMatchBusy(false);
    }
  }

  return { matchBusy, matchRuns, runMatch, retryMatchPoll };
}

export function isMatchInFlight(run: MatchRun): boolean {
  return isMatchRunActive(run.status) && !run.timedOut;
}
