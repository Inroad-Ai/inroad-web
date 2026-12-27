import type { Goal } from "@/lib/workspace/types";

import { MeetChoosing } from "./MeetChoosing";
import { NeverContactPart } from "./NeverContactPart";

export function MeetRules({ goal }: { goal: Goal }) {
  return <MeetChoosing goalId={goal.id} never={<NeverContactPart />} />;
}
