import { GoalEffect } from "@/components/composed/journeys/explore/GoalEffect";
import { ChoosePage } from "@/components/composed/screen/ChoosePage";
import { Panel } from "@/components/ui/Panel";
import { TextLink } from "@/components/ui/TextLink";
import type { Goal } from "@/lib/workspace/types";

import { AlwaysLeaveOut } from "./AlwaysLeaveOut";

/** The industry is changed in Settings, so this page never has anything to save. */
const nothingToSave = () => undefined;

/** How we choose for an Explore goal: the industry, and what it changes. */
export function ExploreRules({ goal }: { goal: Goal }) {
  return (
    <ChoosePage
      info="Your industry decides what Home, People and Learn open on."
      changed={false}
      summary=""
      onSave={nothingToSave}
      onBack={nothingToSave}
      preview={<GoalEffect />}
    >
      <Panel title="Your industry" action={<TextLink href="/settings#pipelines">Change</TextLink>}>
        <p className="break-words text-sm text-ink">{String(goal.intent?.industry ?? goal.text)}</p>
      </Panel>
      <AlwaysLeaveOut />
    </ChoosePage>
  );
}
