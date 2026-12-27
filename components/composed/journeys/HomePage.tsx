"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { GoalResearch } from "@/components/composed/journeys/general/GoalResearch";
import { NextSteps } from "@/components/composed/journeys/NextSteps";
import { JourneyHome } from "@/components/composed/journeys/JourneyHome";
import { GoalFindings } from "@/components/composed/journeys/GoalFindings";
import { GoalForm } from "@/components/composed/journeys/GoalForm";
import { ProfileNudges } from "@/components/composed/journeys/ProfileNudges";
import { FounderHome } from "@/components/composed/journeys/founder/live/FounderToday";
import { LiveSteps } from "@/components/composed/progress/LiveSteps";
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
import { closingLine } from "@/lib/data/match-closing";
import { useMatch } from "@/lib/data/match";
import { useLiveReview } from "@/lib/data/review";
import { useToday } from "@/lib/data/today";
import { JOURNEY_CONFIG } from "@/lib/journeys/config";
import { JOURNEYS, suggestJourney } from "@/lib/journeys/suggest";
import { useCurrentUser, useGoals, useGoalSyncError } from "@/lib/workspace/goals";
import { useUserState } from "@/lib/workspace/store";
import type { JourneyKey } from "@/lib/workspace/types";

const NUDGES: Record<JourneyKey, { id: string; text: string; href: string; cta: string }> = {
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

const NO_FLAG = false;
const NO_DISMISSED: string[] = [];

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

function MatchStatus() {
  const match = useMatch();
  const [dismissed, setDismissed] = useUserState<string | null>("home:searchSeen", null);
  // Read once: the line's 24 hour window does not need to tick while the page is open.
  const [openedAt] = useState(() => Date.now());
  if (match.status !== "ready") return null;
  const closing = closingLine(match.data, dismissed, openedAt);
  if (closing) {
    return (
      <div
        role="status"
        className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-line-strong px-4 py-3 text-sm text-ink"
      >
        <p className="min-w-0 flex-1">
          {closing.text}{" "}
          {closing.saved > 0 ? (
            <Link href="/companies" className="underline underline-offset-4">
              See your jobs
            </Link>
          ) : null}
        </p>
        <Button variant="ghost" size="sm" onClick={() => setDismissed(closing.runId)}>
          Dismiss
        </Button>
      </div>
    );
  }
  const { state, error, steps } = match.data;
  if (state === "running" && steps?.length) {
    return (
      <div className="mb-4">
        <LiveSteps
          title="Finding jobs that fit you"
          intro="They appear on Jobs as they are saved. You can leave this page."
          steps={steps}
          working
        />
      </div>
    );
  }
  if (state === "running") {
    return (
      <p role="status" className="mb-4 rounded-md bg-surface-raised px-4 py-3 text-sm text-ink">
        Finding jobs that fit you. This usually takes a minute or two, and they appear on Jobs as
        they are found.
      </p>
    );
  }
  if (state === "failed") {
    return (
      <p
        role="alert"
        className="mb-4 rounded-md border border-line-strong px-4 py-3 text-sm text-ink"
      >
        {error ?? "The search for companies did not finish."}{" "}
        <Link href="/profile" className="underline underline-offset-4">
          Open your profile
        </Link>
      </p>
    );
  }
  return null;
}

function TodayList({ state }: { state: ReturnType<typeof useToday> }) {
  const waiting = useLiveReview().items.length;
  if (state.status === "loading") return <p className="text-sm text-ink-muted">Loading.</p>;
  if (state.status === "error") {
    return <ErrorBlock what="your list" message={state.message} onRetry={state.reload} />;
  }
  if (state.data.rows.length === 0) {
    if (waiting > 0) return null;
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
  const [welcomed, setWelcomed] = useUserState<boolean>("welcomed", NO_FLAG);
  const [dismissed, setDismissed] = useUserState<string[]>("nudgesDismissed", NO_DISMISSED);

  const cfg = JOURNEY_CONFIG[journey];
  const founder = active?.journey === "founder";
  const today = useToday();
  const waiting = useLiveReview().items.length;
  const words = messageWords(journey);
  // A founder already sees their next step, so the fixed reminder would repeat or contradict it.
  const nudge = founder ? null : NUDGES[journey];
  const showAdd = (goalsLoaded && !hasGoal) || params.get("goal") === "new";

  // Until the goals arrive the page does not know which journey it is for.
  if (!goalsLoaded && !goalsFailed) return <Skeleton className="h-64" />;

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

  return (
    <div>
      {!welcomed ? (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-md bg-surface-raised px-4 py-3">
          <p className="text-sm text-ink">Your workspace is ready, {firstName}.</p>
          <Button variant="ghost" size="xs" onClick={() => setWelcomed(true)}>
            Dismiss
          </Button>
        </div>
      ) : null}

      {goalError ? (
        <p role="alert" className="mb-4 text-sm text-danger">
          {goalError}
        </p>
      ) : null}
      {showAdd ? <AddGoalCard /> : null}

      <PageHeader title="Home" icon="home" />
      <div className="mb-5">
        <h1 className="text-xl font-sans-semibold text-ink">
          {greetingFor(new Date())}
          {firstName ? `, ${firstName}` : ""}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          {waiting > 0
            ? `${waiting} ${waiting === 1 ? `${words.one} waits` : `${words.one}s wait`} for you.`
            : active
              ? cfg.homeSub(active.text)
              : "Add a pipeline to get started."}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        {founder ? (
          <FounderHome
            key={active.id}
            goalId={active.id}
            lead={<NeedsYou />}
            side={<WorkingNow />}
          />
        ) : (
          <>
            <div className="min-w-0 space-y-4">
              <MatchStatus />
              <NeedsYou />
              <ProfileNudges />
              <Panel title="Today">
                <TodayList state={today} />
              </Panel>
            </div>
            <aside>
              <WorkingNow />
            </aside>
          </>
        )}
      </div>

      {hasGoal ? (
        <>
          <div className="mt-6">
            <GoalFindings key={active?.id} />
          </div>
          <NextSteps goalId={active?.id} />
        </>
      ) : null}

      {nudge && !dismissed.includes(nudge.id) ? (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-md bg-surface-raised px-4 py-3">
          <p className="text-sm text-ink">{nudge.text}</p>
          <div className="flex gap-2">
            <Button href={nudge.href} variant="quiet" size="xs">
              {nudge.cta}
            </Button>
            <Button
              variant="ghost"
              size="xs"
              onClick={() => setDismissed([...dismissed, nudge.id])}
            >
              Dismiss
            </Button>
          </div>
        </div>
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
