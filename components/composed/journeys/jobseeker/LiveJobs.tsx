"use client";

import { LEAVE, StopButton } from "@/components/composed/live-search/LiveLayout";
import { Arriving, ResultSection, Waiting } from "@/components/composed/live-search/ResultSection";
import { LiveSteps } from "@/components/composed/progress/LiveSteps";
import { Badge } from "@/components/ui/Badge";
import { useAction } from "@/lib/data/founder-search-controls";
import { stopJobSearch } from "@/lib/data/match";
import type { MatchSummary } from "@/lib/data/types";
import { stripSteps } from "@/lib/jobs/live";

import { JobCard } from "./JobCard";
import type { JobSearch } from "./useJobSearch";

export const FIRST_SEARCH = "Finding jobs that fit you";
const ONE_BY_ONE = "They show here one by one, each with a reason.";
const jobsWord = (count: number, kind = "") => `${count} ${kind}${count === 1 ? "job" : "jobs"}`;

/** Jobs stop arriving once the search goes on to read about their companies. */
export const moreToCome = (match: MatchSummary) =>
  match.state === "running" && match.stage !== "researching";

export function JobSearchStrip({
  match,
  heading,
  band = false,
}: {
  match: MatchSummary;
  heading: string;
  /** Above a whole page of results, which lists the steps beside them. */
  band?: boolean;
}) {
  const stop = useAction();
  const { runId } = match;
  return (
    <LiveSteps
      variant={band ? "band" : "strip"}
      title={heading}
      intro={stop.error ?? LEAVE}
      steps={stripSteps(match).map((step) => ({ ...step, detail: step.detail ?? null }))}
      working
      startedAt={match.startedAt ? Date.parse(match.startedAt) : null}
      action={
        runId ? (
          <StopButton busy={stop.busy} onStop={() => void stop.run(() => stopJobSearch(runId))} />
        ) : null
      }
    />
  );
}

/** Jobs a further search adds, above the ones already there. */
export function NewJobs({
  match,
  jobs,
  first = false,
}: {
  match: MatchSummary;
  jobs: JobSearch["jobs"];
  /** The person had no jobs before this search. */
  first?: boolean;
}) {
  const searching = match.state === "running";
  const found = jobsWord(jobs.length, "new ");
  return (
    <div className="measured grid min-w-0 grid-cols-1 gap-6">
      {searching ? (
        <JobSearchStrip match={match} heading={first ? FIRST_SEARCH : "Finding more jobs"} />
      ) : null}
      <ResultSection
        id="new"
        title={jobs.length ? `${found}${searching ? " so far" : ", best first"}` : "New jobs"}
        sub={jobs.length ? undefined : ONE_BY_ONE}
      >
        <div className="grid grid-cols-1 gap-3">
          <Arriving>
            {jobs.map((row) => (
              <JobCard
                key={row.id}
                row={row}
                searching={searching}
                note={<Badge tone="success">New</Badge>}
              />
            ))}
          </Arriving>
          {moreToCome(match) ? <Waiting /> : null}
        </div>
      </ResultSection>
    </div>
  );
}
