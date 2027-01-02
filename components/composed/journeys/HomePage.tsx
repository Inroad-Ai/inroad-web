"use client";

import type { ReactElement } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { FinishRibbon } from "@/components/composed/journeys/FinishRibbon";
import { GoalResearch } from "@/components/composed/journeys/general/GoalResearch";
import { JourneyHome } from "@/components/composed/journeys/JourneyHome";
import { GoalFindings } from "@/components/composed/journeys/GoalFindings";
import { GoalForm } from "@/components/composed/journeys/GoalForm";
import { HomeNotice, type Reminder } from "@/components/composed/journeys/HomeNotice";
import { JobHome } from "@/components/composed/journeys/jobseeker/JobHome";
import { TodayPanel } from "@/components/composed/journeys/jobseeker/TodayPanel";
import { TopJobs } from "@/components/composed/journeys/jobseeker/TopJobs";
import { useNow } from "@/components/composed/journeys/projects/useProjects";
import { FounderHomePage } from "@/components/composed/journeys/founder/home/FounderHomePage";
import { Screen } from "@/components/composed/screen/Screen";
import { greetingFor } from "@/components/composed/dashboard/today/today-greeting";
import { messageWords } from "@/components/composed/journeys/messages/words";
import { NeedsYou } from "@/components/composed/journeys/NeedsYou";
import { WorkingNow } from "@/components/composed/journeys/WorkingNow";
import { PageHeader } from "@/components/ui/PageHeader";
import { Field } from "@/components/ui/Field";
import { Skeleton } from "@/components/ui/Skeleton";
import { Textarea } from "@/components/ui/Textarea";
import { useNeedsYou } from "@/lib/data/needs-you";
import { needsLine } from "@/lib/needs-you";
import { JOURNEY_CONFIG } from "@/lib/journeys/config";
import { JOURNEYS, suggestJourney } from "@/lib/journeys/suggest";
import { useCurrentUser, useGoals, useGoalSyncError } from "@/lib/workspace/goals";
import type { JourneyKey } from "@/lib/workspace/types";

const REMINDERS: Record<JourneyKey, Reminder> = {
  job_seeker: {
    id: "n-resume",
    text: "Add your resume so fit scores use your real experience.",
    href: "/profile",
    cta: "Open profile",
  },
  founder: {
    id: "n-product",
    text: "Describe your product once. Every search uses it.",
    href: "/product",
    cta: "Open product",
  },
  explore: {
    id: "n-industry",
    text: "Pick a second industry to compare.",
    href: "/explore",
    cta: "Open explore",
  },
  meet_people: {
    id: "n-connect",
    text: "Connect your email to find people you already know.",
    href: "/settings",
    cta: "Open connections",
  },
  general: {
    id: "n-research",
    text: "See what we found and what to look into next.",
    href: "/goal",
    cta: "Open research",
  },
};

function AddGoalCard() {
  const router = useRouter();
  return (
    <GoalForm
      title="Add a pipeline"
      intro="One sentence is enough. You can change it later."
      // Drops ?goal=new so the card closes. The person stays on Home.
      onAdded={() => router.replace("/overview")}
    />
  );
}

function HomeBody() {
  const params = useSearchParams();
  const { firstName } = useCurrentUser();
  const { active, journey, hasGoal, goalsLoaded, goalsFailed } = useGoals();
  const goalError = useGoalSyncError();
  // A tab left open overnight must not still say good evening in the morning.
  const now = useNow(60_000);

  const cfg = JOURNEY_CONFIG[journey];
  const needs = useNeedsYou();
  const words = messageWords(journey);
  const showAdd = (goalsLoaded && !hasGoal) || params.get("goal") === "new";

  // Until the goals arrive the page does not know which journey it is for.
  if (!goalsLoaded && !goalsFailed) return <Skeleton className="h-64 rounded-card" />;

  // No active goal: the only thing to do is add one, and there is nothing to chime about yet.
  if (goalsLoaded && !active && params.get("goal") !== "new") {
    return (
      <div>
        <PageHeader title="Home" icon="home" />
        <h1 className="text-xl font-sans-semibold text-ink">What next?</h1>
        <p className="mb-4 mt-1 text-sm text-ink-muted">
          Add a pipeline and we set up a workspace for it.
        </p>
        <AddGoalCard />
      </div>
    );
  }

  let body: ReactElement;
  if (hasGoal && (journey === "explore" || journey === "meet_people") && !showAdd) {
    body = (
      <>
        <JourneyHome goal={active} journey={journey} />
        <GoalFindings />
      </>
    );
  } else if (hasGoal && journey === "general" && !showAdd) {
    body = <GoalResearch />;
  } else if (active?.journey === "founder") {
    body = (
      <>
        {goalError ? (
          <p role="alert" className="mb-4 text-sm text-danger">
            {goalError}
          </p>
        ) : null}
        {showAdd ? <AddGoalCard /> : null}
        <FounderHomePage key={active.id} goalId={active.id} />
        <GoalFindings />
      </>
    );
  } else if (active?.journey === "job_seeker") {
    body = (
      <>
        {goalError ? (
          <p role="alert" className="mb-4 text-sm text-danger">
            {goalError}
          </p>
        ) : null}
        {showAdd ? <AddGoalCard /> : null}
        <JobHome key={active.id} goal={active} reminder={REMINDERS.job_seeker} />
      </>
    );
  } else {
    body = (
      <div>
        {goalError ? (
          <p role="alert" className="mb-4 text-sm text-danger">
            {goalError}
          </p>
        ) : null}
        {showAdd ? <AddGoalCard /> : null}

        <PageHeader title="Home" icon="home" />
        <div className="mb-5">
          <h1 className="text-xl font-sans-semibold text-ink">
            {greetingFor(new Date(now))}
            {firstName ? `, ${firstName}` : ""}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {needsLine(needs.drafts, needs.news, words.one) ??
              (active ? cfg.homeSub(active.text) : "Add a pipeline to get started.")}
          </p>
        </div>

        <div className="grid gap-6 lg:has-[aside>*]:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="min-w-0 space-y-4">
            {journey === "job_seeker" ? <TopJobs /> : null}
            <NeedsYou />
            <HomeNotice reminder={REMINDERS[journey]} />
            <TodayPanel />
          </div>
          <aside>
            <WorkingNow />
          </aside>
        </div>

        {hasGoal ? <GoalFindings /> : null}
      </div>
    );
  }

  return (
    <>
      <FinishRibbon goalId={active?.id} />
      {body}
    </>
  );
}

export function HomePage() {
  return (
    <Screen>
      <HomeBody />
    </Screen>
  );
}
