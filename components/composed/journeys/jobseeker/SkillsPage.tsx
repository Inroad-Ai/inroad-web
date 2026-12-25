"use client";

import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Skeleton } from "@/components/ui/Skeleton";
import { fetchOverviewInsights } from "@/lib/api-client/client";
import { useLive } from "@/lib/data/use-live";

import { JobGoalGate } from "./JobGoalGate";

export function SkillsPage() {
  return (
    <>
      <PageHeader title="What jobs ask for" icon="target" />
      <JobGoalGate>
        <Skills />
      </JobGoalGate>
    </>
  );
}

function Skills() {
  const insights = useLive(fetchOverviewInsights, "companies-insights");
  if (insights.status === "loading") {
    return (
      <div role="status" aria-label="Loading skills">
        <Skeleton className="h-60 w-full rounded-md" />
      </div>
    );
  }
  if (insights.status === "error") {
    return (
      <ErrorBlock what="what jobs ask for" message={insights.message} onRetry={insights.reload} />
    );
  }
  const skills = insights.data.skills ?? [];
  if (skills.length === 0) {
    return (
      <EmptyBlock
        title="No skills yet"
        action={
          <Button href="/companies" size="sm">
            Open Jobs
          </Button>
        }
      >
        Find more jobs and we will show what they ask for.
      </EmptyBlock>
    );
  }
  const most = Math.max(...skills.map((entry) => entry.roles));
  return (
    <div className="grid max-w-3xl gap-4">
      <p className="text-sm text-ink-muted">
        Read from your {insights.data.companies_considered} most recent companies.
      </p>
      <Panel title="Skills they ask for">
        <ul className="grid gap-3">
          {skills.map((entry) => (
            <li
              key={entry.skill}
              className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] items-center gap-3 text-sm sm:grid-cols-[10rem_1fr_5rem_9rem]"
            >
              <span className="break-words text-ink">{entry.skill}</span>
              <svg
                aria-hidden
                className="h-2 w-full"
                preserveAspectRatio="none"
                viewBox="0 0 100 8"
              >
                <rect
                  width={most ? (entry.roles / most) * 100 : 0}
                  height="8"
                  className={entry.have ? "fill-accent" : "fill-accent/30"}
                />
              </svg>
              <span className="text-ink-muted">
                {entry.roles} {entry.roles === 1 ? "role" : "roles"}
              </span>
              <span className={entry.have ? "text-success" : "text-warning"}>
                {entry.have ? "On your profile" : "Not on your profile"}
              </span>
            </li>
          ))}
        </ul>
        <Button href="/profile" variant="quiet" size="sm" className="mt-4">
          Update your skills
        </Button>
      </Panel>
    </div>
  );
}
