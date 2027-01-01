"use client";

import { greetingFor } from "@/components/composed/dashboard/today/today-greeting";
import { HomeNotice, type Reminder } from "@/components/composed/journeys/HomeNotice";
import { messageWords } from "@/components/composed/journeys/messages/words";
import { NeedsYou } from "@/components/composed/journeys/NeedsYou";
import { useNow } from "@/components/composed/journeys/projects/useProjects";
import { WorkingNow } from "@/components/composed/journeys/WorkingNow";
import { HomeTemplate } from "@/components/composed/screen/HomeTemplate";
import { ListSkeleton } from "@/components/composed/screen/Skeletons";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatStrip } from "@/components/ui/StatStrip";
import { fetchOverviewStats } from "@/lib/api-client/client";
import { useNeedsYou } from "@/lib/data/needs-you";
import { useLive } from "@/lib/data/use-live";
import { useGoalWork } from "@/lib/data/work";
import { firstSearch, jobHomeStep, readyLine } from "@/lib/jobs/home";
import { JOURNEY_CONFIG } from "@/lib/journeys/config";
import { needsLine } from "@/lib/needs-you";
import { useCurrentUser } from "@/lib/workspace/goals";
import type { Goal } from "@/lib/workspace/types";

import { JobBasics } from "./JobBasics";
import { JobFindings } from "./JobFindings";
import { FirstJobSearch, NewJobs } from "./LiveJobs";
import { TodayPanel } from "./TodayPanel";
import { TopJobsPanel, useTopJobs } from "./TopJobs";
import { useJobSearch } from "./useJobSearch";

/** The same numbers the Jobs page counts. A failed read leaves them out: the jobs below say
 * what went wrong, with a way to try again. */
function Numbers() {
  const overview = useLive(
    (token, signal) => fetchOverviewStats(token, signal),
    "companies-overview",
  );
  if (overview.status === "loading") return <Skeleton className="h-20 rounded-card" />;
  if (overview.status === "error" || overview.data.total_companies === 0) return null;
  const { total_companies, by_stage } = overview.data;
  return (
    <StatStrip
      items={[
        { value: total_companies, label: "companies" },
        { value: by_stage.contacted, label: "contacted" },
        { value: by_stage.interviewing, label: "in interview" },
      ]}
    />
  );
}

/** Find a job's Home: what waits, the numbers, the best jobs and notes, and what is running. */
export function JobHome({ goal, reminder }: { goal: Goal; reminder: Reminder }) {
  const { firstName } = useCurrentUser();
  // A tab left open overnight must not still say good evening in the morning.
  const now = useNow(60_000);
  const needs = useNeedsYou();
  const work = useGoalWork(goal.id);
  const search = useJobSearch();
  const { match, searching } = search;
  const first = firstSearch(search);
  // The jobs of a running search have their own place, above the ones already there.
  const jobs = useTopJobs(searching ? match?.startedAt : undefined);
  // The search is on the page already, so it is not listed a second time.
  const working =
    work.status === "ready" && work.data.running.some((item) => item.kind !== "job_search");
  const best = jobs.status === "ready" ? (jobs.data.items[0] ?? null) : null;
  const step = jobHomeStep(needs.drafts, first ? null : best);
  const { one } = messageWords("job_seeker");
  const waiting = needsLine(needs.drafts, needs.news, one);
  const words = {
    searching: {
      hello: "Welcome",
      sub: "We are finding your jobs. They show here as they arrive.",
    },
    ended: { hello: "Your jobs are ready", sub: waiting ?? readyLine(search.jobs.length) },
    none: {
      hello: greetingFor(new Date(now)),
      sub: waiting ?? JOURNEY_CONFIG.job_seeker.homeSub(goal.text),
    },
  }[first ?? "none"];

  return (
    <HomeTemplate
      title={`${words.hello}${firstName ? `, ${firstName}` : ""}`}
      sub={words.sub}
      action={step ? <Button href={step.href}>{step.label}</Button> : null}
      top={first ? null : <Numbers />}
      aside={working ? <WorkingNow /> : undefined}
      bottom={<JobFindings goalId={goal.id} />}
    >
      {match && first ? (
        <FirstJobSearch match={match} jobs={search.jobs} goal={goal.text} />
      ) : match && searching ? (
        search.before === null ? (
          <ListSkeleton label="Loading your search" />
        ) : (
          <>
            <NewJobs match={match} jobs={search.jobs} />
            {jobs.status === "ready" && jobs.data.items.length === 0 ? null : (
              <TopJobsPanel jobs={jobs} />
            )}
          </>
        )
      ) : (
        <TopJobsPanel jobs={jobs} empty={<JobBasics goalId={goal.id} />} />
      )}
      <NeedsYou />
      <HomeNotice reminder={reminder} />
      <TodayPanel />
    </HomeTemplate>
  );
}
