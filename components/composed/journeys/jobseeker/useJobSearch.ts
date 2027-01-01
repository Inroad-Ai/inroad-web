"use client";

import { fetchCompanies } from "@/lib/api-client/client";
import { useMatch } from "@/lib/data/match";
import { useLive } from "@/lib/data/use-live";
import { hadJobsBefore, jobsOf } from "@/lib/jobs/live";

// One search saves far fewer than this.
const RECENT = 50;

/** The running or last job search with the jobs it found, read again as they arrive. */
export function useJobSearch() {
  const read = useMatch();
  const match = read.status === "ready" ? read.data : null;
  const recent = useLive(
    (token, signal) =>
      fetchCompanies(
        { stage: undefined, sort: "created_desc", search: "", page: 1, pageSize: RECENT },
        token,
        signal,
      ),
    "companies-page:recent",
    match !== null && match.state !== "none",
  );
  const rows = recent.status === "ready" ? recent.data.items : null;
  return {
    match,
    searching: match?.state === "running",
    jobs: jobsOf(rows ?? [], match?.found ?? []),
    /** Whether there were jobs before this search; null until that is known. */
    before: rows ? hadJobsBefore(rows, match?.startedAt) : null,
  };
}

export type JobSearch = ReturnType<typeof useJobSearch>;
