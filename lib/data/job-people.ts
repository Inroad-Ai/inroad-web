"use client";

import { useEffect, useState } from "react";

import {
  ApiError,
  fetchJobPeopleSearch,
  startJobPeopleSearch,
  type JobPeopleRun,
} from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { isSearching } from "@/lib/jobs/people-search";

import { invalidate, useLive } from "./use-live";

const POLL_MS = 2000;

export interface JobPeople {
  run: JobPeopleRun | null;
  searching: boolean;
  problem: string | null;
  start: () => void;
}

/** The search for someone to write to about one saved job, followed until it ends. */
export function useJobPeople(companyId: string): JobPeople {
  const key = `job-people:${companyId}`;
  const live = useLive((token, signal) => fetchJobPeopleSearch(companyId, token, signal), key);
  const [starting, setStarting] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const run = live.status === "ready" ? live.data : null;
  const running = isSearching(run);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => invalidate(key), POLL_MS);
    return () => {
      clearInterval(timer);
      // Whoever it found is in the company, the people list and the counts.
      invalidate("compan");
      invalidate("people");
    };
  }, [running, key]);

  async function start() {
    setStarting(true);
    setProblem(null);
    try {
      await startJobPeopleSearch(companyId, await requireAccessToken());
      invalidate(key);
    } catch (caught) {
      setProblem(caught instanceof ApiError ? caught.message : "Could not start. Try again.");
    } finally {
      setStarting(false);
    }
  }

  return { run, searching: starting || running, problem, start: () => void start() };
}
