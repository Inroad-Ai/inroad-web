"use client";

import { Button } from "@/components/ui/Button";
import { TypingDots } from "@/components/ui/TypingDots";
import type { Recommendation } from "@/lib/journeys/recommend";
import { JOURNEY_ORDER, JOURNEYS } from "@/lib/journeys/suggest";
import type { JourneyKey } from "@/lib/workspace/types";

/** The path a sentence points to, and the others to pick instead. Shared by adding and editing a
 * goal, so both read the words the same way. */
export function JourneyPick({
  suggestion,
  recommendation,
  picked,
  onPick,
  keeps = null,
}: {
  suggestion: JourneyKey | null;
  recommendation: Recommendation;
  picked: JourneyKey | null;
  onPick: (journey: JourneyKey) => void;
  /** Editing: the path the goal has now, and its name. It stays unless the words say otherwise. */
  keeps?: { journey: JourneyKey; name: string } | null;
}) {
  const reading = !picked && recommendation.status === "thinking";
  const unclear = !picked && recommendation.status === "unclear" ? recommendation.reason : null;
  const reason = !picked && recommendation.status === "ready" ? recommendation.reason : null;
  const stays = keeps !== null && suggestion === keeps.journey;
  const others = JOURNEY_ORDER.filter((journey) => journey !== suggestion);

  return (
    <>
      {reading ? (
        <p role="status" className="mt-4 flex items-center gap-2 text-sm text-ink-muted">
          Reading what you wrote
          <TypingDots />
        </p>
      ) : null}
      {unclear !== null && !keeps ? (
        <div className="mt-4">
          <p role="status" className="text-sm text-ink-muted">
            {unclear} Or pick the pipeline yourself:
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {JOURNEY_ORDER.map((journey) => (
              <Button key={journey} size="xs" variant="quiet" onClick={() => onPick(journey)}>
                {JOURNEYS[journey].name}
              </Button>
            ))}
          </div>
        </div>
      ) : null}
      {suggestion ? (
        <div className="mt-4">
          <p className="text-sm text-ink">
            {stays ? (
              <>
                This stays <b>{keeps.name}</b>.
              </>
            ) : (
              <>
                This looks like{" "}
                <button
                  type="button"
                  className="font-sans-semibold underline underline-offset-4 hover:text-ink-muted touch:min-h-11"
                  aria-pressed={picked === suggestion}
                  onClick={() => onPick(suggestion)}
                >
                  {JOURNEYS[suggestion].name}
                </button>
                . {JOURNEYS[suggestion].blurb}
              </>
            )}
          </p>
          {reason && !stays ? <p className="mt-1 text-sm text-ink-muted">{reason}</p> : null}
          <div className="mt-2 flex flex-wrap gap-3">
            {others.map((journey) => (
              <button
                key={journey}
                type="button"
                className="text-xs text-ink-muted underline underline-offset-4 hover:text-ink touch:min-h-11"
                onClick={() => onPick(journey)}
              >
                Use {JOURNEYS[journey].name} instead
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </>
  );
}
