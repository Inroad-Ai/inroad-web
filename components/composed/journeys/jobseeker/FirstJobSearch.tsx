"use client";

import { LiveLayout } from "@/components/composed/live-search/LiveLayout";
import {
  all,
  Arriving,
  FULL_CARDS,
  ResultSection,
} from "@/components/composed/live-search/ResultSection";
import { SmallSection } from "@/components/composed/live-search/SmallSection";
import { ToldSection } from "@/components/composed/live-search/ToldSection";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import type { RailStep } from "@/components/ui/StepRail";
import type { Profile } from "@/lib/api-client/client";
import { capital } from "@/lib/data/conversations";
import type { MatchSummary } from "@/lib/data/types";
import { counted } from "@/lib/explore/lists";
import { jobCompanyName } from "@/lib/jobs/company-name";
import { ASKED, askedFor, railSteps } from "@/lib/jobs/live";

import { JobFound } from "./JobFound";
import { FIRST_SEARCH, JobSearchStrip, moreToCome } from "./LiveJobs";
import type { JobSearch } from "./useJobSearch";

function JobsFound({ match, jobs }: { match: MatchSummary; jobs: JobSearch["jobs"] }) {
  const searching = match.state === "running";
  const arriving = moreToCome(match);
  const count = jobs.length;
  const title = counted(count, "job", "jobs");
  return (
    <ResultSection
      id="jobs"
      title={count ? `${title}${arriving ? " so far" : ", best first"}` : "Jobs"}
      sub={
        arriving
          ? "In the order we find them. The best one goes first at the end."
          : "Each one is open now and fits what you asked for."
      }
      href="/companies"
      action={count > (arriving ? FULL_CARDS : 0) ? all(count, "job", "jobs") : undefined}
    >
      <Arriving places={arriving ? FULL_CARDS : 0}>
        {jobs.slice(0, FULL_CARDS).map((row) => (
          <JobFound key={row.id} row={row} searching={searching} />
        ))}
      </Arriving>
    </ResultSection>
  );
}

/** A person's first search, over their whole Home: its steps and every job as it arrives. */
export function FirstJobSearch({
  match,
  jobs,
  goal,
  profile,
}: {
  match: MatchSummary;
  jobs: JobSearch["jobs"];
  /** The goal in their own words, for a profile that names no role. */
  goal: string;
  profile: Profile | null;
}) {
  const searching = match.state === "running";
  const steps = railSteps(match);
  const step = (id: string) => steps.find((each) => each.id === id) as RailStep;
  const read = new Set(match.read);
  const companies = jobs.filter((row) => read.has(row.id));
  const left = match.leftOut.reduce((sum, entry) => sum + (entry.count ?? 1), 0);
  const soFar = searching ? " so far" : "";
  const asked = profile ? askedFor(profile) : null;
  return (
    <LiveLayout
      band={searching ? <JobSearchStrip band match={match} heading={FIRST_SEARCH} /> : null}
      steps={steps}
      told={ASKED}
      searching={searching}
    >
      <JobsFound match={match} jobs={jobs} />
      <SmallSection
        step={step("read")}
        searching={searching}
        title={
          companies.length
            ? `${counted(companies.length, "company", "companies")} ${searching ? "read so far" : "we read about"}`
            : undefined
        }
        items={companies.map((row) => ({
          key: row.id,
          lead: <CompanyLogo logoUrl={row.logo_url ?? null} seed={row.domain} size="row" />,
          name: jobCompanyName(row),
          line: row.profile?.what_it_does ?? row.homepage_description,
          href: `/companies/${row.id}`,
        }))}
        words={["company", "companies"]}
        empty="We could not read about these companies. Each job still links to its own page."
      />
      <SmallSection
        step={step("left")}
        searching={searching}
        title={left ? `${counted(left, "job", "jobs")} left out${soFar}` : undefined}
        items={match.leftOut.map((entry) => ({
          key: `${entry.name}-${entry.why}`,
          icon: "filter",
          name: entry.name ?? capital(entry.why),
          line: entry.name ? entry.why : entry.count ? counted(entry.count, "job", "jobs") : null,
        }))}
        words={["reason", "reasons"]}
        empty="We left nothing out."
      />
      <ToldSection
        id={ASKED.id}
        title={ASKED.label}
        name={asked?.roles || goal}
        line={asked?.rest}
        change="Change what you asked for"
        href="/profile"
      />
    </LiveLayout>
  );
}
