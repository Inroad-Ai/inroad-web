"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { ApiError, fetchGoalResearch, runGoalResearch } from "@/lib/api-client/client";
import type { GoalResearch } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import {
  mergeFindings,
  researchIsBusy,
  runOutcome,
  shownFindings,
  type SeenFinding,
} from "@/lib/journeys/research";

const POLL_MS = 4_000;

/** A goal's research, read again and again while it runs, so each result shows as it is
 * found. One read serves the results and the next steps. Give it a new `key` per goal. */
export function useGoalResearch(goalId: string | undefined) {
  const [research, setResearch] = useState<GoalResearch | null>(null);
  const [items, setItems] = useState<SeenFinding[]>([]);
  const [failed, setFailed] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);
  const [watched, setWatched] = useState(false);
  const [round, setRound] = useState(0);
  const latest = useRef<GoalResearch | null>(null);
  /** A run started and no read has told about it yet. */
  const unread = useRef(false);

  useEffect(() => {
    if (!goalId) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const read = async () => {
      try {
        const next = await fetchGoalResearch(goalId, await requireAccessToken(), controller.signal);
        if (controller.signal.aborted) return;
        const before = latest.current;
        // One read that agents did not answer must not empty the list or end the wait.
        if (!before || next.plan.status !== "unavailable") {
          const watching = before !== null && before.plan.status !== "unavailable";
          latest.current = next;
          setResearch(next);
          setItems((shown) => mergeFindings(shown, shownFindings(next.findings), watching));
        }
        if (next.plan.status !== "unavailable") unread.current = false;
        setFailed(false);
      } catch {
        if (controller.signal.aborted) return;
        setFailed(true);
      }
      // What was read before the run started says nothing about it, so only a read that
      // agents answered can say it is over.
      if (!unread.current) setStarting(false);
      if (unread.current || researchIsBusy(latest.current?.plan.status)) {
        setWatched(true);
        timer = setTimeout(() => void read(), POLL_MS);
      }
    };
    void read();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [goalId, round]);

  /** `suggestion` is the position of a next step; null runs the goal's research again. */
  const start = useCallback(
    async (suggestion: number | null, label: string | null = null) => {
      if (!goalId) return;
      setStarting(true);
      setStartError(null);
      setPicked(label);
      try {
        await runGoalResearch(goalId, suggestion, await requireAccessToken(), label);
        unread.current = true;
        setItems((shown) => shown.map((f) => ({ ...f, fresh: false })));
        setWatched(true);
      } catch (caught) {
        setStartError(
          caught instanceof ApiError
            ? caught.message
            : "That could not start. Check your connection and try again.",
        );
        setPicked(null);
      }
      // Reads what runs now, or the next steps as they are now when the one pressed was gone.
      setRound((n) => n + 1);
    },
    [goalId],
  );

  const status = research?.plan.status;
  const busy = starting || researchIsBusy(status);
  const added = items.filter((f) => f.fresh).length;
  return {
    research,
    items,
    failed,
    busy,
    picked: busy ? picked : null,
    startError,
    /** Said once a run ends in front of the person, never for one that ended earlier. */
    outcome: watched && !busy && !startError ? runOutcome(status, added) : null,
    start,
  };
}

export type GoalResearchView = ReturnType<typeof useGoalResearch>;
