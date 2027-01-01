"use client";

import { Screen } from "@/components/composed/screen/Screen";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Skeleton } from "@/components/ui/Skeleton";
import { TextLink } from "@/components/ui/TextLink";
import { useGoals } from "@/lib/workspace/goals";

import { AlwaysLeaveOut } from "./rules/AlwaysLeaveOut";
import { ExploreRules } from "./rules/ExploreRules";
import { FounderRules } from "./rules/FounderRules";
import { JobRules } from "./rules/JobRules";
import { MeetRules } from "./rules/MeetRules";

function ForPipeline() {
  const { active, goalsLoaded, goalsFailed } = useGoals();
  if (!goalsLoaded && !goalsFailed) return <Skeleton className="h-48 rounded-card" />;
  if (!active) return null;
  return (
    <Panel title="Your industry">
      <p className="text-sm text-ink">
        {String(active.intent?.industry ?? active.text)}{" "}
        <TextLink href="/settings#pipelines">Change</TextLink>
      </p>
    </Panel>
  );
}

export function RulesPage() {
  const { active } = useGoals();
  // These have their own header and two columns, on components/composed/screen/ChoosePage.
  if (active?.journey === "meet_people") {
    return (
      <Screen>
        <MeetRules goal={active} />
      </Screen>
    );
  }
  if (active?.journey === "founder") {
    return (
      <Screen>
        <FounderRules key={active.id} goalId={active.id} />
      </Screen>
    );
  }
  if (active?.journey === "job_seeker") {
    return (
      <Screen>
        <JobRules key={active.id} />
      </Screen>
    );
  }
  if (active?.journey === "explore") {
    return (
      <Screen>
        <ExploreRules goal={active} />
      </Screen>
    );
  }
  return (
    <Screen>
      <PageHeader title="How we choose" icon="target" />
      <div className="grid max-w-3xl gap-4">
        <ForPipeline />
        <AlwaysLeaveOut />
      </div>
    </Screen>
  );
}
