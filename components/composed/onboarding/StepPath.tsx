"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import type { JourneyId } from "@/lib/api-client/pending-paths";
import { journeyAvailable } from "@/lib/features";
import { JOURNEY_CONFIG } from "@/lib/journeys/config";
import { decidePath } from "@/lib/journeys/path-choice";
import { useJourneyRecommendation } from "@/lib/journeys/recommend";

import { IndustryPicker } from "./IndustryPicker";
import { JOURNEY_ORDER, JOURNEYS } from "@/lib/journeys/suggest";
import type { IntakeEnding } from "@/lib/onboarding/intake";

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
    hint: "Type the industry you want to explore.",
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
  preferred,
  about,
  goal,
  initialIntent,
  askJobTitle,
  busy,
  error,
  intake,
  onAddMore,
  onChoose,
}: {
  /** The read from Step 3, used when the recommender cannot answer. */
  suggested: JourneyId;
  /** The path picked on the home page, if any. */
  preferred: JourneyId | null;
  /** Both Step 2 answers; the server adds what Step 1 found and the resume. */
  about: string;
  goal: string;
  initialIntent: PathIntent;
  askJobTitle: boolean;
  busy: boolean;
  error: string | null;
  /** How the short conversation ended; when present the recommender is not asked again. */
  intake: IntakeEnding | null;
  /** Back to the step where they describe themselves. */
  onAddMore: () => void;
  onChoose: (journey: JourneyId, intent: PathIntent) => void;
}) {
  const recommendation = useJourneyRecommendation(intake ? "" : goal, intake ? "" : about, 0);
  const [picked, setPicked] = useState<JourneyId | null>(null);
  const [answer, setAnswer] = useState(initialIntent);
  const choice = decidePath({
    intake,
    recommendation,
    keyword: wanted,
    available: journeyAvailable,
    preferred,
  });
  if (!choice) {
    return (
      <p role="status" className="text-sm text-ink-muted">
        Reading everything you told us to pick your path.
      </p>
    );
  }
  const suggested: JourneyId =
    choice.kind === "recommended" || choice.kind === "keyword" ? choice.journey : "job_seeker";
  const main = JOURNEYS[suggested];

  const choose = (id: JourneyId) => {
    if (QUESTIONS[id] && (id !== "job_seeker" || askJobTitle)) {
      // What was already read fills the one question, so they type less.
      const read = choice.kind === "recommended" && choice.journey === id;
      const details = read ? choice.details : undefined;
      const known: PathIntent = {
        ...(details?.industry ? { industry: details.industry } : {}),
        ...(details?.who ? { who: details.who } : {}),
        ...(details?.where ? { where_text: details.where } : {}),
      };
      setAnswer((current) => ({ ...known, ...current }));
      setPicked(id);
    } else onChoose(id, {});
  };

  if (picked) {
    const question = QUESTIONS[picked]!;
    const value = text(answer, question.key).trim();
    const why = text(answer, "why").trim();
    const where = text(answer, "where_text").trim();
    return (
      <div>
        <h1 className="text-balance text-3xl font-sans-bold tracking-tight text-ink">
          {JOURNEYS[picked].name}
        </h1>
        <p className="mt-2 text-sm text-ink-muted">One question, then you are in.</p>
        <div className="mt-6 grid max-w-xl gap-5">
          {picked === "explore" ? (
            <IndustryPicker
              value={text(answer, question.key)}
              maxLength={MAX_ANSWER}
              onChange={(industry) => setAnswer({ ...answer, [question.key]: industry })}
            />
          ) : (
            <Field label={question.label} hint={question.hint} htmlFor="path-answer">
              <Input
                id="path-answer"
                value={text(answer, question.key)}
                maxLength={MAX_ANSWER}
                onChange={(e) => setAnswer({ ...answer, [question.key]: e.target.value })}
              />
            </Field>
          )}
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
            Pick another pipeline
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

  const unclear = choice.kind === "unclear";
  const options = choice.kind === "options" ? choice.options : [];
  if (choice.kind === "unclear" || choice.kind === "options") {
    const listed =
      unclear || options.length === 0
        ? JOURNEY_ORDER.filter((id) => journeyAvailable(id)).map((id) => ({
            journey: id,
            label: JOURNEYS[id].name,
            reason: JOURNEYS[id].blurb,
          }))
        : options;
    return (
      <div>
        <h1 className="text-balance text-3xl font-sans-bold tracking-tight text-ink">
          {unclear ? "Tell us a little more" : "Which of these fits you best?"}
        </h1>
        {unclear ? (
          <Notice tone="neutral" boxed className="mt-4">
            {(choice.kind === "unclear" && choice.reason) ||
              "We could not tell what you want yet. Add what you do and what you want from the next few months."}
          </Notice>
        ) : (
          <p className="mt-2 text-sm text-ink-muted">
            We are not sure yet, so we will not guess. Pick the closest one. You can change it
            later.
          </p>
        )}
        {unclear ? (
          <Button className="mt-5" disabled={busy} onClick={onAddMore}>
            Add more details
          </Button>
        ) : null}
        <ul className="mt-6 grid gap-2 sm:grid-cols-2">
          {listed.map((option) => (
            <li key={option.journey}>
              <button
                type="button"
                disabled={busy}
                onClick={() => choose(option.journey)}
                className="h-full w-full rounded-card border border-line bg-surface p-4 text-left hover:border-accent-line disabled:opacity-60"
              >
                <span className="block text-sm font-sans-semibold text-ink">{option.label}</span>
                <span className="mt-1 block text-xs text-ink-muted">{option.reason}</span>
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

  return (
    <div>
      <h1 className="text-balance text-3xl font-sans-bold tracking-tight text-ink">
        We think this pipeline fits you
      </h1>
      <section className="mt-8 rounded-card border-2 border-accent bg-accent-subtle/40 p-6">
        <span className="grid h-10 w-10 place-items-center rounded-sm bg-accent-subtle text-accent">
          <Ic n={JOURNEY_CONFIG[suggested].icon} />
        </span>
        <h2 className="mt-3 text-xl font-sans-semibold text-ink">{main.name}</h2>
        <p className="mt-2 text-sm text-ink-muted">{main.blurb}</p>
        {choice.kind === "recommended" ? (
          <p className="mt-2 text-sm text-ink">{choice.reason}</p>
        ) : null}
        {choice.kind === "recommended" && choice.assumed ? (
          <p className="mt-2 text-sm text-ink-muted">
            This is our best read from what you told us. Pick another one below if it is not right.
          </p>
        ) : null}
        <p className="mt-3 text-sm text-ink">
          <span className="text-ink-muted">Includes: </span>
          {main.contains}
        </p>
        <Button className="mt-5" size="lg" loading={busy} onClick={() => choose(suggested)}>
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
              onClick={() => choose(id)}
              className="h-full w-full rounded-card border border-line bg-surface p-4 text-left hover:border-accent-line disabled:opacity-60"
            >
              <span className="text-accent">
                <Ic n={JOURNEY_CONFIG[id].icon} size="s" />
              </span>
              <span className="mt-2 block text-sm font-sans-semibold text-ink">
                {JOURNEYS[id].name}
              </span>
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
