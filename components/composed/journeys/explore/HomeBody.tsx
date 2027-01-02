"use client";

import { useRef } from "react";

import { greetingFor } from "@/components/composed/dashboard/today/today-greeting";
import { HomeTemplate } from "@/components/composed/screen/HomeTemplate";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { PageSkeleton } from "@/components/composed/screen/Skeletons";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  useExploreMoves,
  useExploreOverview,
  useExplorePeople,
  type ExploreIndustry,
} from "@/lib/data/explore";
import type { EarlyResults } from "@/lib/data/explore-preview";
import { counted } from "@/lib/explore/lists";
import { isNewPipeline } from "@/lib/explore/industry-steps";
import { newsLine } from "@/lib/explore/news";
import { openLabel } from "@/lib/open-label";
import { useCurrentUser, useGoals } from "@/lib/workspace/goals";

import { AskForm } from "./AskForm";
import { foundSoFar, GoalWaiting, researching, useHomeGoal, type HomeGoal } from "./GoalBand";
import { HomeFeed } from "./HomeFeed";
import { HomeSide } from "./HomeSide";
import { IndustryBuilding } from "./IndustryBuilding";
import { IndustryResults } from "./IndustryResults";
import { YourIndustry } from "./YourIndustry";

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

/** What sits under the results: a question, the news from elsewhere, and where the person was. */
function Under({ goal, name, slug }: { goal?: ExploreIndustry; name?: string; slug?: string }) {
  return (
    <div className="grid grid-cols-1 items-start gap-4 border-t border-line pt-6 lg:grid-cols-main-side">
      <div className="grid min-w-0 grid-cols-1 gap-4">
        <AskForm />
        <HomeFeed goal={goal} />
      </div>
      <aside className="grid min-w-0 grid-cols-1 gap-4">
        <HomeSide goalSlug={slug} goalName={name} />
      </aside>
    </div>
  );
}

function ReadyHome({
  listed,
  justReady,
  early,
}: {
  listed: ExploreIndustry;
  /** What was found is still the news. Later the page says what changed. */
  justReady: boolean;
  /** What was on screen while it was researched. */
  early?: EarlyResults;
}) {
  const { firstName } = useCurrentUser();
  const hello = useHello();
  const { slug, name } = listed;
  // The list has no paragraph; it comes with the industry, in the same read as the companies.
  const read = useExploreOverview(slug);
  const moves = useExploreMoves(slug);
  const people = useExplorePeople(slug);
  // The cards already on screen stay until the finished ones can take their place.
  const loading = [read, moves, people].some((each) => each.status === "loading");
  const full = read.status === "ready" ? read.data?.industry : undefined;
  return (
    <HomeTemplate
      title={justReady ? `Your industry is ready${firstName ? `, ${firstName}` : ""}` : hello}
      sub={
        justReady
          ? `We read ${counted(listed.companiesTotal, "company", "companies")} in ${name}.`
          : moves.status === "error"
            ? `The news in ${name} did not load. Everything else is here.`
            : newsLine(name, moves.status === "ready" ? (moves.data ?? []) : null)
      }
      headerActions={<Today />}
      action={
        <>
          <Button href="/explore" variant="quiet">
            Pick a second industry
          </Button>
          <Button href={`/explore/${slug}`}>{openLabel(name, "your industry")}</Button>
        </>
      }
      bottom={<Under goal={listed} slug={slug} />}
    >
      {early && loading ? (
        <IndustryBuilding mine name={name} progress={{ step: "copy" }} found={early} />
      ) : (
        <IndustryResults
          slug={slug}
          name={name}
          yours={<YourIndustry name={name} line={listed.blurb || full?.paragraph} />}
        />
      )}
    </HomeTemplate>
  );
}

/** No industry is open yet: none was named, it is being researched, or it could not be read. */
function OpenHome({ goal }: { goal: Exclude<HomeGoal, { kind: "ready" | "loading" }> }) {
  const { firstName } = useCurrentUser();
  const hello = useHello();
  const asking = goal.kind === "asking" ? goal : null;
  const name =
    (asking?.ask?.status === "ready" ? asking.ask.data.name : undefined) ?? asking?.words;
  const busy = asking !== null && researching(asking) !== undefined;
  return (
    <HomeTemplate
      title={busy ? `Welcome${firstName ? `, ${firstName}` : ""}` : hello}
      sub={
        goal.kind === "error"
          ? "Your industry did not load. The rest of your home is here."
          : busy
            ? `We are researching your industry. Everything shows here as it arrives, about 4 minutes in all.`
            : asking
              ? `${name} is not open yet. The news from the other industries is below.`
              : "Pick an industry and everything about it shows here."
      }
      action={
        busy ? undefined : (
          <Button href="/explore">{asking ? "Open a ready industry" : "Pick an industry"}</Button>
        )
      }
      headerActions={<Today />}
      bottom={<Under name={name} />}
    >
      {goal.kind === "error" ? (
        <ErrorBlock what="your goal" message={goal.message} onRetry={goal.reload} />
      ) : null}
      {asking ? <GoalWaiting goal={asking} /> : null}
    </HomeTemplate>
  );
}

/** Home for an Explore goal: its industry while it is researched and once it is open, each part
 * of it filling in by itself, then the news and where the person left off. */
export function HomeBody() {
  const goal = useHomeGoal();
  const { active } = useGoals();
  /** It was researched while this page was open, so it is worth saying that it is ready. */
  const waited = useRef(false);
  const early = useRef<EarlyResults>(undefined);
  if (goal.kind === "asking" && researching(goal) !== undefined) {
    waited.current = true;
    early.current = foundSoFar(goal) ?? early.current;
  }
  if (goal.kind === "loading")
    return (
      <>
        <PageHeader title="Home" icon="home" />
        <PageSkeleton label="Loading your home" />
      </>
    );
  if (goal.kind === "ready")
    return (
      <ReadyHome
        key={goal.industry.slug}
        listed={goal.industry}
        justReady={waited.current || isNewPipeline(active?.createdAt, Date.now())}
        early={early.current}
      />
    );
  return <OpenHome goal={goal} />;
}
