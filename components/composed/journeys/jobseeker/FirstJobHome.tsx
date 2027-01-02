"use client";

import { useFindCompanies } from "@/components/composed/dashboard/research/useFindCompanies";
import { NeedsYou } from "@/components/composed/journeys/NeedsYou";
import { GreyNote } from "@/components/composed/live-search/GreyNote";
import { HomeTemplate } from "@/components/composed/screen/HomeTemplate";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { TextLink } from "@/components/ui/TextLink";
import { useProfile } from "@/hooks/useProfile";
import type { MatchSummary } from "@/lib/data/types";
import { jobCompanyName } from "@/lib/jobs/company-name";
import { readyLine } from "@/lib/jobs/home";
import { openLabel } from "@/lib/open-label";
import { useCurrentUser } from "@/lib/workspace/goals";
import type { Goal } from "@/lib/workspace/types";

import { FirstJobSearch } from "./FirstJobSearch";
import { JobFindings } from "./JobFindings";
import type { JobSearch } from "./useJobSearch";

/** Find a job's Home from the start of the first search until the person acts on a job. */
export function FirstJobHome({
  goal,
  match,
  jobs,
}: {
  goal: Goal;
  match: MatchSummary;
  jobs: JobSearch["jobs"];
}) {
  const { firstName } = useCurrentUser();
  const { profile } = useProfile();
  const find = useFindCompanies();
  const named = (words: string) => (firstName ? `${words}, ${firstName}` : words);
  const results = <FirstJobSearch match={match} jobs={jobs} goal={goal.text} profile={profile} />;

  if (match.state === "running") {
    return (
      <HomeTemplate
        title={named("Welcome")}
        sub="We are finding your jobs. They show here as they arrive."
        top={<NeedsYou />}
      >
        {results}
      </HomeTemplate>
    );
  }

  const best = jobs[0];
  return (
    <HomeTemplate
      title={named("Your jobs are ready")}
      sub={readyLine(jobs.length)}
      action={
        <>
          <Button variant="quiet" loading={find.starting} onClick={() => void find.findCompanies()}>
            Find more jobs
          </Button>
          <Button href={`/companies/${best.id}`}>
            {openLabel(jobCompanyName(best), "the best job", (name) => `the ${name} job`)}
          </Button>
        </>
      }
      top={
        <>
          {find.missingProfile ? (
            <Notice boxed>
              Add your resume first, then we can search.{" "}
              <TextLink href="/resume">Add your resume</TextLink>
            </Notice>
          ) : find.error ? (
            <Notice boxed>{find.error}</Notice>
          ) : null}
          <NeedsYou />
        </>
      }
      bottom={
        <>
          {profile && !profile.resume_parsed_json ? (
            <GreyNote href="/profile" action="Open profile">
              Add your resume so fit scores use your real experience.
            </GreyNote>
          ) : null}
          <JobFindings goalId={goal.id} />
        </>
      }
    >
      {results}
    </HomeTemplate>
  );
}
