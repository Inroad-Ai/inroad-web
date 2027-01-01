"use client";

import { greetingFor } from "@/components/composed/dashboard/today/today-greeting";
import { HomeTemplate } from "@/components/composed/screen/HomeTemplate";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { PageSkeleton } from "@/components/composed/screen/Skeletons";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatStrip } from "@/components/ui/StatStrip";
import { useExploreIndustry, useExploreMoves, type ExploreIndustry } from "@/lib/data/explore";
import { newsLine } from "@/lib/explore/news";
import { useCurrentUser } from "@/lib/workspace/goals";

import { AskForm } from "./AskForm";
import { GoalCard, GoalWaiting, useHomeGoal, type HomeGoal } from "./GoalBand";
import { HomeFeed } from "./HomeFeed";
import { HomeSide } from "./HomeSide";
import { useFollows, useSaved } from "./hooks";

function useHello(): string {
  const { firstName } = useCurrentUser();
  const hello = greetingFor(new Date());
  return firstName ? `${hello}, ${firstName}` : hello;
}

function Today() {
  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return <span className="text-xs text-ink-muted">{today}</span>;
}

function ReadyHome({ listed }: { listed: ExploreIndustry }) {
  const hello = useHello();
  const { slug, name } = listed;
  // The list has the name and the companies; the parts and problems come with the industry.
  const read = useExploreIndustry(slug);
  const moves = useExploreMoves(slug);
  const { follows } = useFollows();
  const { counts, status } = useSaved();
  const full = read.status === "ready" ? read.data : null;
  const numbers = [
    { value: listed.companiesTotal.toLocaleString("en-US"), label: "companies" },
    ...(full
      ? [
          { value: full.subAreas.length, label: "parts" },
          { value: full.problems.length, label: "problems they solve" },
        ]
      : []),
    ...(moves.status === "ready"
      ? [{ value: moves.data?.length ?? 0, label: "stories, 30 days" }]
      : []),
    ...(status === "ready"
      ? [{ value: follows.length + counts.total, label: "followed or saved" }]
      : []),
  ];
  return (
    <HomeTemplate
      title={hello}
      sub={
        moves.status === "error"
          ? `The news in ${name} did not load. Everything else is here.`
          : newsLine(name, moves.status === "ready" ? (moves.data ?? []) : null)
      }
      action={
        <Button href={`/explore/${slug}`} icon={<Ic n="arrow" size="s" />} iconPosition="end">
          Explore {name}
        </Button>
      }
      headerActions={<Today />}
      top={<StatStrip items={numbers} />}
      aside={<HomeSide goalSlug={slug} />}
    >
      <AskForm />
      <GoalCard industry={full ?? listed} />
      <HomeFeed goal={listed} moves={moves} />
    </HomeTemplate>
  );
}

/** No industry is open yet: none was named, it is being built, or it could not be read. */
function OpenHome({ goal }: { goal: Exclude<HomeGoal, { kind: "ready" | "loading" }> }) {
  const hello = useHello();
  const asking = goal.kind === "asking" ? goal : null;
  const name =
    (asking?.ask?.status === "ready" ? asking.ask.data.name : undefined) ?? asking?.words;
  return (
    <HomeTemplate
      title={hello}
      sub={
        goal.kind === "error"
          ? "Your industry did not load. The rest of your home is here."
          : asking
            ? `${name} is not open yet. The news from the other industries is below.`
            : "Pick an industry and its news shows here first."
      }
      action={
        <Button href="/explore">{asking ? "Open a ready industry" : "Pick an industry"}</Button>
      }
      headerActions={<Today />}
      aside={<HomeSide goalName={name} preparing={asking ? <GoalWaiting goal={asking} /> : null} />}
    >
      {goal.kind === "error" ? (
        <ErrorBlock what="your goal" message={goal.message} onRetry={goal.reload} />
      ) : null}
      <AskForm />
      <HomeFeed />
    </HomeTemplate>
  );
}

/** Home for an Explore goal: the question box and the news on the left, what is on its way and
 * where the person left off on the right. */
export function HomeBody() {
  const goal = useHomeGoal();
  if (goal.kind === "loading")
    return (
      <>
        <PageHeader title="Home" icon="home" />
        <PageSkeleton label="Loading your home" />
      </>
    );
  if (goal.kind === "ready") return <ReadyHome key={goal.industry.slug} listed={goal.industry} />;
  return <OpenHome goal={goal} />;
}
