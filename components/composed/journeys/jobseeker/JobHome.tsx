"use client";

import { greetingFor } from "@/components/composed/dashboard/today/today-greeting";
import { HomeNotice, type Reminder } from "@/components/composed/journeys/HomeNotice";
import { messageWords } from "@/components/composed/journeys/messages/words";
import { NeedsYou } from "@/components/composed/journeys/NeedsYou";
import { useNow } from "@/components/composed/journeys/projects/useProjects";
import { WorkingNow } from "@/components/composed/journeys/WorkingNow";
import { HomeTemplate } from "@/components/composed/screen/HomeTemplate";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatStrip } from "@/components/ui/StatStrip";
import { fetchOverviewStats } from "@/lib/api-client/client";
import { useNeedsYou } from "@/lib/data/needs-you";
import { useLive } from "@/lib/data/use-live";
import { useGoalWork } from "@/lib/data/work";
import { jobHomeStep } from "@/lib/jobs/home";
import { JOURNEY_CONFIG } from "@/lib/journeys/config";
import { needsLine } from "@/lib/needs-you";
import { useCurrentUser } from "@/lib/workspace/goals";
import type { Goal } from "@/lib/workspace/types";

import { JobBasics } from "./JobBasics";
import { JobFindings } from "./JobFindings";
import { TodayPanel } from "./TodayPanel";
import { TopJobsPanel, useTopJobs } from "./TopJobs";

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
  const jobs = useTopJobs();
  const work = useGoalWork(goal.id);
  const working = work.status === "ready" && work.data.running.length > 0;
  const best = jobs.status === "ready" ? (jobs.data.items[0] ?? null) : null;
  const step = jobHomeStep(needs.drafts, best);
  const { one } = messageWords("job_seeker");

  return (
    <HomeTemplate
      title={`${greetingFor(new Date(now))}${firstName ? `, ${firstName}` : ""}`}
      sub={needsLine(needs.drafts, needs.news, one) ?? JOURNEY_CONFIG.job_seeker.homeSub(goal.text)}
      action={step ? <Button href={step.href}>{step.label}</Button> : null}
      top={<Numbers />}
      aside={working ? <WorkingNow /> : undefined}
      bottom={<JobFindings goalId={goal.id} />}
    >
      <TopJobsPanel jobs={jobs} empty={<JobBasics goalId={goal.id} />} />
      <NeedsYou />
      <HomeNotice reminder={reminder} />
      <TodayPanel />
    </HomeTemplate>
  );
}
