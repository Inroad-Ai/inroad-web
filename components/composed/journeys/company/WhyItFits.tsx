"use client";

import { Claim } from "@/components/composed/workspace/Claim";
import { Panel } from "@/components/ui/Panel";
import { useMatch } from "@/lib/data/match";
import { isEarlyScore, whyItFits } from "@/lib/jobs/row";
import type { CompanyDetail } from "@/lib/types";

/** Two reasons, the one thing against it, and the score every page shows. */
export function WhyItFits({ detail }: { detail: CompanyDetail }) {
  const { reasons, proof, gap } = whyItFits(detail);
  const match = useMatch();
  const searching = match.status === "ready" && match.data.state === "running";
  return (
    <Panel tone="accent" title="Why it fits you">
      {reasons.length + proof.length > 0 ? (
        <ul className="grid gap-1 text-sm text-ink">
          {[...reasons, ...proof].map((reason) => (
            <li key={reason.text}>
              <Claim claim={reason} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-ink-muted">We could not say why yet.</p>
      )}
      {gap ? (
        <p className="mt-2 text-sm text-ink">
          <span className="font-sans-semibold">Worth knowing:</span> {gap}
        </p>
      ) : null}
      {detail.fit_score != null ? (
        <p className="mt-2 text-xs text-ink-muted">
          Fit {detail.fit_score} of 100
          {isEarlyScore(detail, searching) ? ". Early score, it can change." : ""}
        </p>
      ) : null}
    </Panel>
  );
}
