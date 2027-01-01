import { Notice } from "@/components/ui/Notice";
import { TextLink } from "@/components/ui/TextLink";
import type { EditPlan } from "@/lib/journeys/edit-goal";
import { pathName } from "@/lib/journeys/goals";
import { JOURNEYS } from "@/lib/journeys/suggest";
import type { Goal, JourneyKey } from "@/lib/workspace/types";

/** What saving an edited goal will do, said before it is saved. */
export function EditOutcome({
  goal,
  plan,
  journey,
  active,
}: {
  goal: Goal;
  plan: EditPlan;
  journey: JourneyKey;
  active: boolean;
}) {
  if (plan.kind === "none") return null;
  if (plan.kind === "replace") {
    return (
      <Notice tone="neutral" boxed className="mt-4">
        Saving opens a new {JOURNEYS[journey].name} pipeline in its place. Your {pathName(goal)}{" "}
        pipeline is marked done and keeps what it found. Emails you already scheduled from it wait
        until you reopen it: <TextLink href="/settings#waiting">see what is waiting</TextLink>.
      </Notice>
    );
  }
  if (plan.kind === "rename") {
    if (journey === "job_seeker") {
      return (
        <p className="mt-3 text-sm text-ink-muted">
          This changes only the name. Your job search uses the roles{" "}
          <TextLink href="/profile">on your profile</TextLink>.
        </p>
      );
    }
    return <p className="mt-3 text-sm text-ink-muted">This changes only the name.</p>;
  }
  return (
    <p className="mt-3 text-sm text-ink-muted">
      {!active
        ? "This pipeline is not active, so saving does not start a search."
        : plan.kind === "search"
          ? "Saving starts a new search with these words."
          : plan.kind === "products"
            ? "Next we ask about the website, before anything is searched."
            : "Next we ask who to find, before anything is searched."}
    </p>
  );
}
