"use client";

import { LEAVE, LiveLayout, StopButton } from "@/components/composed/live-search/LiveLayout";
import {
  all,
  BestFirst,
  ResultSection,
  sectionId,
  Waiting,
} from "@/components/composed/live-search/ResultSection";
import { LiveSteps } from "@/components/composed/progress/LiveSteps";
import { Badge } from "@/components/ui/Badge";
import { Panel } from "@/components/ui/Panel";
import { StepRail } from "@/components/ui/StepRail";
import { useProfile } from "@/hooks/useProfile";
import { useAction } from "@/lib/data/founder-search-controls";
import { stopJobSearch } from "@/lib/data/match";
import type { MatchSummary } from "@/lib/data/types";
import { jobCompanyName } from "@/lib/jobs/company-name";
import { askedFor, railSteps, stripSteps } from "@/lib/jobs/live";

import { JobCard } from "./JobCard";
import { LeftOutList } from "./LeftOutPanel";
import type { JobSearch } from "./useJobSearch";

const FIRST_SEARCH = "Finding jobs that fit you";
const ONE_BY_ONE = "They show here one by one, each with a reason.";
const jobsWord = (count: number, kind = "") => `${count} ${kind}${count === 1 ? "job" : "jobs"}`;

/** Jobs stop arriving once the search goes on to read about their companies. */
const moreToCome = (match: MatchSummary) =>
  match.state === "running" && match.stage !== "researching";

function JobSearchStrip({ match, heading }: { match: MatchSummary; heading: string }) {
  const stop = useAction();
  const { runId } = match;
  return (
    <LiveSteps
      variant="strip"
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

/** What a search found. The best one goes first only when it ends: while it runs a better one
 * can still come, and the first card would keep changing. */
function JobsFound({ match, jobs }: { match: MatchSummary; jobs: JobSearch["jobs"] }) {
  const searching = match.state === "running";
  const best = searching ? undefined : jobs[0];
  const read = new Set(match.read);
  const note = (id: string) => {
    if (read.has(id)) return "Company read";
    return match.stage === "researching" ? "Reading the company" : null;
  };
  const card = (row: JobSearch["jobs"][number]) => (
    <JobCard key={row.id} row={row} searching={searching} note={note(row.id)} best={row === best} />
  );
  return (
    <ResultSection
      id="jobs"
      title={
        best
          ? `Start with ${best.matched_role_title ?? "the job"} at ${jobCompanyName(best)}`
          : jobs.length
            ? `${jobsWord(jobs.length)} so far`
            : "Jobs that fit you"
      }
      sub={
        best
          ? "The closest match to what you asked for."
          : jobs.length
            ? moreToCome(match)
              ? "In the order we find them. The best one goes first at the end."
              : "Best first. Now we are reading about each company."
            : ONE_BY_ONE
      }
      href="/companies"
      action={best ? all(jobs.length, "job", "jobs") : undefined}
    >
      <div className="grid grid-cols-1 gap-3">
        {jobs.length ? (
          <BestFirst best={best ? card(best) : null}>
            {jobs.filter((row) => row !== best).map(card)}
          </BestFirst>
        ) : null}
        {moreToCome(match) ? <Waiting /> : null}
      </div>
    </ResultSection>
  );
}

/** The roles, places and skills the search works from. */
function AskedFor({ goal }: { goal: string }) {
  const { profile } = useProfile();
  const asked = profile ? askedFor(profile) : null;
  return (
    <div className="break-words text-sm">
      <p className="font-sans-semibold text-ink">{asked?.roles || goal}</p>
      {asked?.rest ? <p className="text-ink-muted">{asked.rest}</p> : null}
    </div>
  );
}

/** A person's first search, over their whole Home: its steps and every job as it arrives. */
export function FirstJobSearch({
  match,
  jobs,
  goal,
}: {
  match: MatchSummary;
  jobs: JobSearch["jobs"];
  /** The goal in their own words, for a profile that names no role. */
  goal: string;
}) {
  return (
    <LiveLayout
      strip={
        match.state === "running" ? <JobSearchStrip match={match} heading={FIRST_SEARCH} /> : null
      }
      rail={
        <StepRail
          label="What we are finding"
          steps={railSteps(match)}
          // The companies read are those of the jobs, so both steps open the jobs.
          idOf={(id) => sectionId(id === "read" ? "jobs" : id)}
        />
      }
    >
      <JobsFound match={match} jobs={jobs} />
      {match.leftOut.length ? (
        <ResultSection id="left" title="Left out">
          <Panel>
            <LeftOutList leftOut={match.leftOut} />
          </Panel>
        </ResultSection>
      ) : null}
      <ResultSection id="asked" title="What you asked for" href="/profile" action="Change it">
        <Panel>
          <AskedFor goal={goal} />
        </Panel>
      </ResultSection>
    </LiveLayout>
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
          <BestFirst best={null}>
            {jobs.map((row) => (
              <JobCard
                key={row.id}
                row={row}
                searching={searching}
                note={<Badge tone="success">New</Badge>}
              />
            ))}
          </BestFirst>
          {moreToCome(match) ? <Waiting /> : null}
        </div>
      </ResultSection>
    </div>
  );
}
