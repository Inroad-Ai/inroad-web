"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Notice } from "@/components/ui/Notice";
import { Panel } from "@/components/ui/Panel";
import { Skeleton } from "@/components/ui/Skeleton";
import { intakeTurn } from "@/lib/api-client/client";
import type { PrefillRow } from "@/lib/api-client/pending-paths";
import {
  basisLabel,
  foundFacts,
  MAX_ANSWER,
  placeholderFor,
  talkAfter,
  textFromConversation,
  viewOf,
  type IntakeTalk,
} from "@/lib/onboarding/intake";

import type { LookupState } from "./StepFound";
import { STARTERS } from "./StepTell";

/** A short conversation that learns who the person is and what they want: one opening
 * message, then at most a few questions chosen from their answers. */
export function StepIntake({
  token,
  rows,
  lookup,
  initialText,
  talk,
  reopen,
  onTalk,
  onFallback,
  onDone,
}: {
  token: string;
  rows: PrefillRow[];
  lookup: LookupState;
  initialText: string;
  /** Kept by the flow, so leaving this step and coming back loses nothing. */
  talk: IntakeTalk;
  /** Open a finished conversation ready to be rewritten. */
  reopen: boolean;
  onTalk: (talk: IntakeTalk) => void;
  /** The short form takes over; `text` is everything typed so far, `chosen` when the person
   * picked it rather than the server. */
  onFallback: (text: string, chosen: boolean) => void;
  onDone: (text: { about: string; goal: string }) => void;
}) {
  const written = talk.answers.join("\n") || initialText;
  const [editing, setEditing] = useState(() => reopen && talk.ending !== null);
  const [text, setText] = useState(() => (editing ? written : talk.question ? "" : initialText));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const unchanged = editing && text.trim() === written.trim();
  const tooLong = !unchanged && text.trim().length > MAX_ANSWER;

  const finish = (done: IntakeTalk) => onDone(textFromConversation(done.answers, done.slots));

  async function send(answer: string) {
    const said = answer.trim();
    if (!said || busy) return;
    setBusy(true);
    setError(null);
    const asked = editing ? "" : (talk.question?.text ?? "");
    try {
      const turn = await intakeTurn({ answer: said, question: asked, restart: editing }, token);
      const view = viewOf(turn);
      if (view.kind === "fallback") {
        onFallback(editing ? said : [...talk.answers, said].join("\n"), false);
        return;
      }
      const next = talkAfter(talk, said, turn, view, editing);
      setText("");
      setEditing(false);
      onTalk(next);
      if (next.ending) finish(next);
    } catch {
      setError("We could not send that. Your answer is still here, so try again.");
    } finally {
      setBusy(false);
    }
  }

  function submit() {
    // Nothing changed, so the ending already reached still stands.
    if (unchanged) finish(talk);
    else void send(text);
  }

  if (talk.ending && !editing) {
    return (
      <div>
        <h1 className="text-balance text-3xl font-sans-bold tracking-tight text-ink">
          We have what we need.
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Next we show how we understood you, and you can correct it.
        </p>
        <Button className="mt-6" loading={busy} onClick={() => finish(talk)}>
          Continue
        </Button>
        <Button
          variant="ghost"
          className="ml-2 mt-6"
          onClick={() => {
            setText(written);
            setEditing(true);
          }}
        >
          Change my answers
        </Button>
      </div>
    );
  }

  const question = editing ? null : talk.question;
  const opening = !editing && !question;
  const facts = foundFacts(rows);
  return (
    <div>
      <h1 className="text-balance text-3xl font-sans-bold tracking-tight text-ink">
        {editing
          ? "Change your answers."
          : question
            ? "One quick question."
            : "What should we work on first?"}
      </h1>
      <div aria-live="polite" className="mt-6">
        <p className="text-base font-sans-semibold text-ink">
          {editing
            ? "Edit what you told us, then continue."
            : question
              ? question.text
              : "Tell us who you are and what you want, in your own words."}
        </p>
        {opening ? (
          <p className="mt-1 text-sm text-ink-muted">
            A few lines is enough. We ask a little more only if we need it.
          </p>
        ) : null}
      </div>

      {question && question.choices.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {question.choices.map((choice) => (
            <li key={choice}>
              <Chip
                aria-pressed={undefined}
                disabled={busy}
                className="disabled:opacity-60"
                onClick={() => void send(choice)}
              >
                {choice}
              </Chip>
            </li>
          ))}
        </ul>
      ) : null}

      <form
        className="mt-4"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <label htmlFor="intake-answer" className="sr-only">
          {question ? "Your answer" : "About you"}
        </label>
        <div className="rounded-card border border-line-control p-3 focus-within:ring-2 focus-within:ring-accent">
          <textarea
            id="intake-answer"
            autoFocus
            rows={3}
            value={text}
            maxLength={MAX_ANSWER}
            placeholder={placeholderFor(question ? question.asks : null)}
            disabled={busy}
            onChange={(event) => setText(event.target.value)}
            className="block w-full resize-y border-0 bg-transparent text-base text-ink outline-none placeholder:text-ink-faint"
          />
          <div className="mt-2 flex justify-end">
            <Button type="submit" loading={busy} disabled={!text.trim() || tooLong}>
              Continue
            </Button>
          </div>
        </div>
        {opening ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {STARTERS.map((starter) => (
              <Chip
                key={starter.label}
                aria-pressed={undefined}
                onClick={() => setText(starter.goal)}
              >
                {starter.label}
              </Chip>
            ))}
          </div>
        ) : null}
        {tooLong ? (
          <Notice boxed className="mt-4">
            Please shorten this to {MAX_ANSWER} characters or fewer.
          </Notice>
        ) : null}
        {error ? (
          <Notice boxed className="mt-4">
            {error}
          </Notice>
        ) : null}
        <div className="mt-5 flex items-center gap-3">
          {editing ? (
            <Button
              type="button"
              variant="ghost"
              disabled={busy}
              onClick={() => {
                setEditing(false);
                setError(null);
              }}
            >
              Cancel
            </Button>
          ) : null}
          {error ? (
            <Button
              type="button"
              variant="ghost"
              onClick={() => onFallback(editing ? text : talk.answers.join("\n") || text, true)}
            >
              Use the short form
            </Button>
          ) : null}
        </div>
      </form>

      {opening ? <Found facts={facts} lookup={lookup} /> : null}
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
    <div className="mt-10">
      <Panel title="What we found about you">
        <ul className="divide-y divide-line">
          {facts.map((fact) => (
            <li key={`${fact.label}-${fact.value}`} className="flex flex-wrap gap-3 py-3">
              <span className="w-24 shrink-0 text-sm text-ink-muted">{fact.label}</span>
              <span className="min-w-0 flex-1 break-words text-sm text-ink">{fact.value}</span>
              <span className="text-xs text-ink-muted">{basisLabel(fact.basis)}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
