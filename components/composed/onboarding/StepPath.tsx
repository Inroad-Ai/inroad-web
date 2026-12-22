"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import type { JourneyId } from "@/lib/api-client/pending-paths";
import { journeyAvailable } from "@/lib/features";
import { starterIntent } from "@/lib/journeys/goals";
import { useJourneyRecommendation } from "@/lib/journeys/recommend";
import { JOURNEY_ORDER, JOURNEYS } from "@/lib/journeys/suggest";

export type PathIntent = Record<string, unknown>;

const MAX_ANSWER = 200;

/** Journeys that need one more answer before the goal can be saved. */
const QUESTIONS: Partial<Record<JourneyId, { key: string; label: string; hint: string }>> = {
  job_seeker: {
    key: "target_role",
    label: "Which job title are you looking for?",
    hint: "For example product designer or data analyst.",
  },
  explore: {
    key: "industry",
    label: "Which industry do you want to explore?",
    hint: "For example climate tech, healthcare or logistics.",
  },
  meet_people: {
    key: "who",
    label: "Who do you want to meet?",
    hint: "For example founders in fintech or hiring managers in design.",
  },
};

const text = (intent: PathIntent, key: string) =>
  typeof intent[key] === "string" ? (intent[key] as string) : "";

export function StepPath({
  suggested: wanted,
  about,
  goal,
  initialIntent,
  askJobTitle,
  busy,
  error,
  onChoose,
}: {
  /** The read from Step 3, used when the recommender cannot answer. */
  suggested: JourneyId;
  /** Both Step 2 answers; the server adds what Step 1 found and the resume. */
  about: string;
  goal: string;
  initialIntent: PathIntent;
  askJobTitle: boolean;
  busy: boolean;
  error: string | null;
  onChoose: (journey: JourneyId, intent: PathIntent) => void;
}) {
  const recommendation = useJourneyRecommendation(goal, about, 0);
  const [picked, setPicked] = useState<JourneyId | null>(null);
  const [answer, setAnswer] = useState(initialIntent);
  const recommended =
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
  const suggested = recommended ?? (journeyAvailable(wanted) ? wanted : "job_seeker");
  const main = JOURNEYS[suggested];

  const label =
    recommendation.status === "ready" && recommended === "general" ? recommendation.label : "";
  const choose = (id: JourneyId) => {
    if (QUESTIONS[id] && (id !== "job_seeker" || askJobTitle)) {
      // What the recommender already read fills the one question, so they type less.
      const read = recommendation.status === "ready" && recommendation.journey === id;
      const details = read ? recommendation.details : undefined;
      const known: PathIntent = {
        ...(details?.industry ? { industry: details.industry } : {}),
        ...(details?.who ? { who: details.who } : {}),
        ...(details?.where ? { where_text: details.where } : {}),
      };
      setAnswer((current) => ({ ...known, ...current }));
      setPicked(id);
    } else if (id === "general")
      onChoose(id, starterIntent("general", goal, { kind: label ?? "" }));
    else onChoose(id, {});
  };

  if (picked) {
    const question = QUESTIONS[picked]!;
    const value = text(answer, question.key).trim();
    const why = text(answer, "why").trim();
    const where = text(answer, "where_text").trim();
    return (
      <div>
        <h1 className="text-balance font-display text-title text-ink">{JOURNEYS[picked].name}</h1>
        <p className="mt-2 text-sm text-ink-muted">One question, then you are in.</p>
        <div className="mt-6 grid max-w-xl gap-5">
          <Field label={question.label} hint={question.hint} htmlFor="path-answer">
            <Input
              id="path-answer"
              value={text(answer, question.key)}
              maxLength={MAX_ANSWER}
              onChange={(e) => setAnswer({ ...answer, [question.key]: e.target.value })}
            />
          </Field>
          {picked === "meet_people" ? (
            <>
              <Field label="Why? (optional)" htmlFor="path-why">
                <Input
                  id="path-why"
                  value={text(answer, "why")}
                  maxLength={MAX_ANSWER}
                  onChange={(e) => setAnswer({ ...answer, why: e.target.value })}
                />
              </Field>
              <Field
                label="Where? (optional)"
                hint="A city or country, such as Karachi. Leave it empty to search anywhere."
                htmlFor="path-where"
              >
                <Input
                  id="path-where"
                  value={text(answer, "where_text")}
                  maxLength={MAX_ANSWER}
                  onChange={(e) => setAnswer({ ...answer, where_text: e.target.value })}
                />
              </Field>
            </>
          ) : null}
        </div>
        <div className="mt-6 flex items-center gap-3">
          <Button variant="ghost" disabled={busy} onClick={() => setPicked(null)}>
            Pick another path
          </Button>
          <Button
            loading={busy}
            disabled={!value}
            onClick={() =>
              onChoose(picked, {
                [question.key]: value,
                ...(picked === "meet_people" && why ? { why } : {}),
                ...(picked === "meet_people" && where ? { where: [where] } : {}),
              })
            }
          >
            Finish setup
          </Button>
        </div>
        {error ? (
          <Notice boxed className="mt-6">
            {error}
          </Notice>
        ) : null}
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-balance font-display text-title text-ink">
        We think this is the right path for you
      </h1>
      <section className="mt-8 rounded-md border border-line-strong bg-surface p-6">
        <h2 className="font-display text-xl text-ink">
          {label ? `This looks like: ${label}` : main.name}
        </h2>
        <p className="mt-2 text-sm text-ink-muted">{main.blurb}</p>
        {recommended && recommendation.status === "ready" ? (
          <p className="mt-2 text-sm text-ink">{recommendation.reason}</p>
        ) : null}
        <p className="mt-3 text-sm text-ink">
          <span className="text-ink-muted">Includes: </span>
          {main.contains}
        </p>
        <Button className="mt-5" size="lg" loading={busy} onClick={() => choose(suggested)}>
          Start with {label || main.name}
        </Button>
      </section>
      <h2 className="mt-10 text-sm font-sans-semibold text-ink">Or pick a different one</h2>
      <ul className="mt-3 grid gap-2 sm:grid-cols-3">
        {JOURNEY_ORDER.filter((id) => id !== suggested && journeyAvailable(id)).map((id) => (
          <li key={id}>
            <button
              type="button"
              disabled={busy}
              onClick={() => choose(id)}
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
