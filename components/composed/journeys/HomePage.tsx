"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { GoalResearch } from "@/components/composed/journeys/general/GoalResearch";
import { NextSteps } from "@/components/composed/journeys/NextSteps";
import { JourneyHome } from "@/components/composed/journeys/JourneyHome";
import { GoalForm } from "@/components/composed/journeys/GoalForm";
import { ProfileNudges } from "@/components/composed/journeys/ProfileNudges";
import { FounderHome } from "@/components/composed/journeys/founder/live/FounderToday";
import { LiveSteps } from "@/components/composed/progress/LiveSteps";
import { Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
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
      title="Add your goal"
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
              See your companies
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
          title="Finding companies that fit you"
          intro="They appear on Companies as they are saved. You can leave this page."
          steps={steps}
          working
        />
      </div>
    );
  }
  if (state === "running") {
    return (
      <p role="status" className="mb-4 rounded-md bg-surface-raised px-4 py-3 text-sm text-ink">
        Finding companies that fit you. This usually takes a minute or two, and they appear on
        Companies as they are found.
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

/** Drafts written for this goal (by a project, Ask or the daily review) that wait to be read. */
function WaitingInReview() {
  const review = useLiveReview();
  const count = review.items.length;
  if (count === 0) return null;
  const names = review.items
    .slice(0, 3)
    .map((d) => d.person_name)
    .join(", ");
  return (
    <div className="mb-4 flex items-center justify-between gap-4 rounded-md border border-line-strong p-4">
      <div className="min-w-0 flex-1">
        <p className="font-sans-semibold text-ink">
          {count === 1 ? "1 message waits" : `${count} messages wait`} for you in Review
        </p>
        <p className="mt-1 text-sm text-ink-muted">
          To {names}
          {count > 3 ? ` and ${count - 3} more` : ""}.
        </p>
      </div>
      <Button href="/messages/review" size="sm" className="shrink-0">
        Read them
      </Button>
    </div>
  );
}

function TodayList({ state }: { state: ReturnType<typeof useToday> }) {
  const waiting = useLiveReview().items.length;
  if (state.status === "loading") return <p className="text-sm text-ink-muted">Loading.</p>;
  if (state.status === "error") {
    return (
      <p role="alert" className="text-sm text-danger">
        Could not load your list. Refresh to try again.
      </p>
    );
  }
  if (state.data.rows.length === 0) {
    if (waiting > 0) return null;
    return (
      <div className="rounded-md border border-line p-4">
        <p className="font-sans-semibold text-ink">Nothing needs you today</p>
        <p className="mt-1 text-sm text-ink-muted">
          New matches and follow-ups show up here as they come in.{" "}
          <Link href="/companies" className="underline underline-offset-4">
            See your companies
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
  // A founder already sees their next step, so the fixed reminder would repeat or contradict it.
  const nudge = founder ? null : NUDGES[journey];
  const showAdd = (goalsLoaded && !hasGoal) || params.get("goal") === "new";

  // Until the goals arrive the page does not know which journey it is for.
  if (!goalsLoaded && !goalsFailed) return <Skeleton className="h-64" />;

  // No active goal: the only thing to do is add one, so nothing else is shown.
  if (goalsLoaded && !active && params.get("goal") !== "new") {
    return (
      <div>
        <PageTitle title="What next?" sub="Add a goal and we set up a workspace for it." />
        <AddGoalCard />
      </div>
    );
  }

  if (hasGoal && (journey === "explore" || journey === "meet_people") && !showAdd) {
    return (
      <>
        <JourneyHome goal={active} journey={journey} />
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

      <PageTitle
        title={founder ? cfg.homeTitle : "Today"}
        sub={active ? cfg.homeSub(active.text) : "Add a goal to get started."}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        {founder ? (
          <FounderHome key={active.id} goalId={active.id} lead={<WaitingInReview />} />
        ) : (
          <div>
            <MatchStatus />
            <WaitingInReview />
            <ProfileNudges />
            <TodayList state={today} />
          </div>
        )}
      </div>

      {hasGoal ? <NextSteps goalId={active?.id} /> : null}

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
