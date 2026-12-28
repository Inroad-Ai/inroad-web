import { LiveSteps } from "@/components/composed/progress/LiveSteps";
import { Notice } from "@/components/ui/Notice";
import type { Widen } from "@/lib/api-client/client";
import type { MatchSummary } from "@/lib/data/types";

import { SearchOutcomeCard } from "./SearchOutcomeCard";

/** What the running or last search says, right under the button that started it. */
export function JobSearchStatus({
  match,
  busy,
  onWiden,
}: {
  match: MatchSummary;
  busy: boolean;
  onWiden: (widen: Widen) => void;
}) {
  if (match.state === "running") {
    return (
      <LiveSteps
        title="Finding more jobs"
        intro="New jobs appear in the list as they are found. You can leave this page."
        steps={(match.steps ?? []).map((step) => ({ ...step, detail: step.detail ?? null }))}
        working
      />
    );
  }
  if (match.state === "failed") {
    return <Notice boxed>{match.error ?? "The last search did not finish."}</Notice>;
  }
  return <SearchOutcomeCard match={match} busy={busy} onWiden={onWiden} />;
}
