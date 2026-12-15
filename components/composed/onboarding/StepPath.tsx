"use client";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import type { JourneyId } from "@/lib/api-client/pending-paths";
import { journeyAvailable } from "@/lib/features";
import { useJourneyRecommendation } from "@/lib/journeys/recommend";
import { JOURNEY_ORDER, JOURNEYS } from "@/lib/journeys/suggest";

export function StepPath({
  suggested: wanted,
  about,
  goal,
  busy,
  error,
  onChoose,
}: {
  /** The read from Step 3, used when the recommender cannot answer. */
  suggested: JourneyId;
  /** Both Step 2 answers; the server adds what Step 1 found and the resume. */
  about: string;
  goal: string;
  busy: boolean;
  error: string | null;
  onChoose: (journey: JourneyId) => void;
}) {
  const recommendation = useJourneyRecommendation(goal, about, 0);
  const picked =
    recommendation.status === "ready" && journeyAvailable(recommendation.journey)
      ? recommendation.journey
      : null;
  if (recommendation.status === "thinking") {
    return (
      <p role="status" className="text-sm text-ink-muted">
        Reading everything you told us to pick your path.
      </p>
    );
  }
  const suggested = picked ?? (journeyAvailable(wanted) ? wanted : "job_seeker");
  const main = JOURNEYS[suggested];
  return (
    <div>
      <h1 className="text-balance font-display text-title text-ink">
        We think this is the right path for you
      </h1>
      <section className="mt-8 rounded-md border border-line-strong bg-surface p-6">
        <h2 className="font-display text-xl text-ink">{main.name}</h2>
        <p className="mt-2 text-sm text-ink-muted">{main.blurb}</p>
        {picked && recommendation.status === "ready" ? (
          <p className="mt-2 text-sm text-ink">{recommendation.reason}</p>
        ) : null}
        <p className="mt-3 text-sm text-ink">
          <span className="text-ink-muted">Includes: </span>
          {main.contains}
        </p>
        <Button className="mt-5" size="lg" loading={busy} onClick={() => onChoose(suggested)}>
          Start with {main.name}
        </Button>
      </section>
      <h2 className="mt-10 text-sm font-sans-semibold text-ink">Or pick a different one</h2>
      <ul className="mt-3 grid gap-2 sm:grid-cols-3">
        {JOURNEY_ORDER.filter((id) => id !== suggested && journeyAvailable(id)).map((id) => (
          <li key={id}>
            <button
              type="button"
              disabled={busy}
              onClick={() => onChoose(id)}
              className="h-full w-full rounded-md border border-line bg-surface p-4 text-left hover:bg-surface-raised disabled:opacity-60"
            >
              <span className="block text-sm font-sans-semibold text-ink">{JOURNEYS[id].name}</span>
              <span className="mt-1 block text-xs text-ink-muted">{JOURNEYS[id].blurb}</span>
            </button>
          </li>
        ))}
      </ul>
      {error ? (
        <Notice boxed className="mt-6">
          {error}
        </Notice>
      ) : null}
    </div>
  );
}
