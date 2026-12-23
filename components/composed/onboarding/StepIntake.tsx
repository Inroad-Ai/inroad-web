"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import { Textarea } from "@/components/ui/Textarea";
import { intakeTurn } from "@/lib/api-client/client";
import type { PrefillRow } from "@/lib/api-client/pending-paths";
import {
  basisLabel,
  foundFacts,
  placeholderFor,
  textFromConversation,
  viewOf,
  type Basis,
  type IntakeEnding,
} from "@/lib/onboarding/intake";

import type { LookupState } from "./StepFound";
import { STARTERS } from "./StepTell";

export interface IntakeQuestion {
  asks: string;
  text: string;
  choices: string[];
}

export interface IntakeResume {
  question: IntakeQuestion | null;
  ending: IntakeEnding | null;
  slots: Record<string, { value: string; basis: Basis }>;
}

type Phase =
  | { kind: "opening" }
  | { kind: "question"; question: IntakeQuestion }
  | { kind: "ending"; ending: IntakeEnding };

const startPhase = (resume: IntakeResume): Phase =>
  resume.ending
    ? { kind: "ending", ending: resume.ending }
    : resume.question
      ? { kind: "question", question: resume.question }
      : { kind: "opening" };

/** A short conversation that learns who the person is and what they want: one opening
 * message, then at most a few questions chosen from their answers. */
export function StepIntake({
  token,
  rows,
  lookup,
  initialText,
  resume,
  onFallback,
  onDone,
}: {
  token: string;
  rows: PrefillRow[];
  lookup: LookupState;
  initialText: string;
  resume: IntakeResume;
  /** The server wants the two fixed questions; `text` is everything typed so far. */
  onFallback: (text: string) => void;
  onDone: (
    text: { about: string; goal: string },
    ending: IntakeEnding,
    slots: Record<string, { value: string; basis: Basis }>,
  ) => void;
}) {
  const [phase, setPhase] = useState<Phase>(() => startPhase(resume));
  const [answers, setAnswers] = useState<string[]>([]);
  const [slots, setSlots] = useState(resume.slots);
  const [text, setText] = useState(() => (phase.kind === "question" ? "" : initialText));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send(answer: string) {
    const said = answer.trim();
    if (!said || busy) return;
    setBusy(true);
    setError(null);
    const asked = phase.kind === "question" ? phase.question.text : "";
    try {
      const turn = await intakeTurn(said, asked, token);
      const all = [...answers, said];
      setAnswers(all);
      const view = viewOf(turn);
      if (view.kind === "fallback") {
        onFallback(all.join("\n"));
        return;
      }
      const nextSlots = turn.card?.slots ?? slots;
      setSlots(nextSlots);
      setText("");
      if (view.kind === "question") {
        setPhase({ kind: "question", question: view.question });
        return;
      }
      setPhase({ kind: "ending", ending: view.ending });
      onDone(textFromConversation(all, nextSlots), view.ending, nextSlots);
    } catch {
      setError("We could not send that. Your answer is still here, so try again.");
    } finally {
      setBusy(false);
    }
  }

  if (phase.kind === "ending") {
    return (
      <div>
        <h1 className="text-balance font-display text-title text-ink">We have what we need.</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Next we show how we understood you, and you can correct it.
        </p>
        <Button
          className="mt-6"
          loading={busy}
          onClick={() => onDone(textFromConversation(answers, slots), phase.ending, slots)}
        >
          Continue
        </Button>
        <Button variant="ghost" className="ml-2 mt-6" onClick={() => onFallback(initialText)}>
          Change my answers
        </Button>
      </div>
    );
  }

  const question = phase.kind === "question" ? phase.question : null;
  const facts = foundFacts(rows);
  return (
    <div>
      <h1 className="text-balance font-display text-title text-ink">
        {question ? "One quick question." : "Tell us about you."}
      </h1>
      <div aria-live="polite" className="mt-6">
        <p className="text-base font-sans-semibold text-ink">
          {question ? question.text : "Tell us who you are and what you want, in your own words."}
        </p>
        {!question ? (
          <p className="mt-1 text-sm text-ink-muted">
            A few lines is enough. We ask a little more only if we need it.
          </p>
        ) : null}
      </div>

      {question && question.choices.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {question.choices.map((choice) => (
            <li key={choice}>
              <button
                type="button"
                disabled={busy}
                onClick={() => void send(choice)}
                className="rounded-full border border-line-strong bg-surface px-3 py-1.5 text-sm text-ink hover:bg-surface-raised disabled:opacity-60"
              >
                {choice}
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <form
        className="mt-4"
        onSubmit={(event) => {
          event.preventDefault();
          void send(text);
        }}
      >
        <label htmlFor="intake-answer" className="sr-only">
          {question ? "Your answer" : "About you"}
        </label>
        <Textarea
          id="intake-answer"
          autoFocus
          value={text}
          maxLength={1200}
          placeholder={placeholderFor(question ? question.asks : null)}
          disabled={busy}
          onChange={(event) => setText(event.target.value)}
        />
        {!question ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {STARTERS.map((starter) => (
              <button
                key={starter.label}
                type="button"
                onClick={() => setText(starter.goal)}
                className="rounded-full border border-line-strong bg-surface px-3 py-1.5 text-sm text-ink hover:bg-surface-raised"
              >
                {starter.label}
              </button>
            ))}
          </div>
        ) : null}
        {error ? (
          <Notice boxed className="mt-4">
            {error}
          </Notice>
        ) : null}
        <div className="mt-5 flex items-center gap-3">
          <Button type="submit" loading={busy} disabled={!text.trim()}>
            Continue
          </Button>
          {error ? (
            <Button
              type="button"
              variant="ghost"
              onClick={() => onFallback(answers.join("\n") || text)}
            >
              Use the short form
            </Button>
          ) : null}
        </div>
      </form>

      {!question ? <Found facts={facts} lookup={lookup} /> : null}
    </div>
  );
}

function Found({ facts, lookup }: { facts: ReturnType<typeof foundFacts>; lookup: LookupState }) {
  if (lookup === "loading") {
    return (
      <div className="mt-10 grid max-w-sm gap-2" role="status" aria-label="Looking you up">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-4 w-32" />
      </div>
    );
  }
  if (facts.length === 0) {
    return (
      <p className="mt-10 text-sm text-ink-muted">
        We could not find anything public about you. That is fine, tell us in your own words.
      </p>
    );
  }
  return (
    <section className="mt-10" aria-labelledby="intake-found">
      <h2 id="intake-found" className="text-sm font-sans-semibold text-ink">
        What we found about you
      </h2>
      <ul className="mt-3 divide-y divide-line rounded-md border border-line">
        {facts.map((fact) => (
          <li key={`${fact.label}-${fact.value}`} className="flex flex-wrap gap-3 px-4 py-3">
            <span className="w-24 shrink-0 text-sm text-ink-muted">{fact.label}</span>
            <span className="min-w-0 flex-1 break-words text-sm text-ink">{fact.value}</span>
            <span className="text-xs text-ink-muted">{basisLabel(fact.basis)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
