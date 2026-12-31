import { TextLink } from "@/components/ui/TextLink";
import type { SeenFinding } from "@/lib/journeys/research";

import { FindingActions } from "./FindingActions";

/** Everything known about a result, and what to do with it. */
export function FindingDetail({ finding, busy }: { finding: SeenFinding; busy: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-4 text-sm">
      <FindingActions finding={finding} />
      {finding.kind === "person" && !finding.personId && busy ? (
        <p className="text-ink-muted">You can write to them as soon as this research ends.</p>
      ) : null}
      <div>
        <h3 className="font-sans-semibold text-ink">
          {finding.quote ? "Why it matters to you" : "What the page says"}
        </h3>
        <p className="mt-1 break-words text-ink">{finding.detail}</p>
      </div>
      {finding.quote ? (
        <div>
          <h3 className="font-sans-semibold text-ink">What the page says</h3>
          <blockquote className="mt-1 break-words border-l-2 border-line-strong pl-3 text-ink-muted">
            &ldquo;{finding.quote}&rdquo;
          </blockquote>
        </div>
      ) : null}
      <p className="text-ink-muted">
        Read on{" "}
        <TextLink href={finding.href} external>
          {finding.source}
        </TextLink>
      </p>
    </div>
  );
}
