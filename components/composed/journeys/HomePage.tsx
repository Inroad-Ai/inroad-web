"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { GoalResearch } from "@/components/composed/journeys/general/GoalResearch";
import { NextSteps } from "@/components/composed/journeys/NextSteps";
import { JourneyHome } from "@/components/composed/journeys/JourneyHome";
import { GoalFindings } from "@/components/composed/journeys/GoalFindings";
import { GoalForm } from "@/components/composed/journeys/GoalForm";
import { HomeNotice, type Reminder } from "@/components/composed/journeys/HomeNotice";
import { TopJobs } from "@/components/composed/journeys/jobseeker/TopJobs";
import { useNow } from "@/components/composed/journeys/projects/useProjects";
import { FounderHomePage } from "@/components/composed/journeys/founder/home/FounderHomePage";
import { ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { greetingFor } from "@/components/composed/dashboard/today/today-greeting";
import { messageWords } from "@/components/composed/journeys/messages/words";
import { NeedsYou } from "@/components/composed/journeys/NeedsYou";
import { WorkingNow } from "@/components/composed/journeys/WorkingNow";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Field } from "@/components/ui/Field";
import { Skeleton } from "@/components/ui/Skeleton";
import { Textarea } from "@/components/ui/Textarea";
import { useNeedsYou } from "@/lib/data/needs-you";
import { useToday } from "@/lib/data/today";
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

function TodayPanel({ state }: { state: ReturnType<typeof useToday> }) {
  const { total } = useNeedsYou();
  // "Nothing needs you" would be wrong beside something that does.
  if (state.status === "ready" && state.data.rows.length === 0 && total > 0) return null;
  return (
    <Panel title="Today">
      <TodayList state={state} />
    </Panel>
  );
}

function TodayList({ state }: { state: ReturnType<typeof useToday> }) {
  if (state.status === "loading") return <p className="text-sm text-ink-muted">Loading.</p>;
  if (state.status === "error") {
    return <ErrorBlock what="your list" message={state.message} onRetry={state.reload} />;
  }
  if (state.data.rows.length === 0) {
    return (
      <div className="rounded-md border border-line p-4">
        <p className="font-sans-semibold text-ink">Nothing needs you today</p>
        <p className="mt-1 text-sm text-ink-muted">
          New matches and follow-ups show up here as they come in.{" "}
          <Link href="/companies" className="underline underline-offset-4">
            See your jobs
          </Link>
        </p>
      </div>
    );
  }
  return (
    <ol className="divide-y divide-line rounded-md border border-line">
      {state.data.rows.map((row) => (
        <li key={row.id} className="flex items-center justify-between gap-4 p-4">
          <div className="min-w-0 flex-1">
            <p className="font-sans-semibold text-ink">{row.title}</p>
            <p className="mt-1 text-sm text-ink-muted">{row.why}</p>
          </div>
          <Button href={row.href} variant="quiet" size="sm" className="shrink-0">
            {row.cta}
          </Button>
        </li>
      ))}
    </ol>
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
  const today = useToday();
  const needs = useNeedsYou();
  const words = messageWords(journey);
  const showAdd = (goalsLoaded && !hasGoal) || params.get("goal") === "new";

  // Until the goals arrive the page does not know which journey it is for.
  if (!goalsLoaded && !goalsFailed) return <Skeleton className="h-64 rounded-card" />;

  // No active goal: the only thing to do is add one, so nothing else is shown.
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

  if (hasGoal && (journey === "explore" || journey === "meet_people") && !showAdd) {
    return (
      <>
        <JourneyHome goal={active} journey={journey} />
        <div className="mt-6">
          <GoalFindings key={active?.id} />
        </div>
        <NextSteps goalId={active?.id} />
      </>
    );
  }
  if (hasGoal && journey === "general" && !showAdd) return <GoalResearch />;
  if (active?.journey === "founder") {
    return (
      <>
        {goalError ? (
          <p role="alert" className="mb-4 text-sm text-danger">
            {goalError}
          </p>
        ) : null}
        {showAdd ? <AddGoalCard /> : null}
        <FounderHomePage key={active.id} goalId={active.id} />
        <NextSteps goalId={active.id} />
      </>
    );
  }

  return (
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
          <TodayPanel state={today} />
        </div>
        <aside>
          <WorkingNow />
        </aside>
      </div>

      {hasGoal ? (
        <>
          <div className="mt-6">
            <GoalFindings key={active?.id} />
          </div>
          <NextSteps goalId={active?.id} />
        </>
      ) : null}
    </div>
  );
}

export function HomePage() {
  return (
    <Screen>
      <HomeBody />
    </Screen>
  );
}
