"use client";

import { useState } from "react";

import { ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import type { FounderSample, FounderWriting } from "@/lib/api-client/founder-writing";
import { saveWriting, useFounderWriting, writeSample } from "@/lib/data/founder-writing";
import { TONES, wordCount } from "@/lib/data/writing-rules";
import { useGoals } from "@/lib/workspace/goals";

import { AddRuleCard, WritingRulesCard } from "./WritingRulesCard";

const message = (caught: unknown) =>
  caught instanceof Error ? caught.message : "Something went wrong. Try again.";

function Tones({
  writing,
  busy,
  onPick,
}: {
  writing: FounderWriting;
  busy: boolean;
  onPick: (tone: FounderWriting["tone"]) => void;
}) {
  const changed = writing.learned_from;
  return (
    <section
      aria-labelledby="writing-tone"
      className="rounded-card border border-line bg-surface p-4"
    >
      <h2 id="writing-tone" className="font-sans-semibold text-ink">
        How it sounds
      </h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {TONES.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={writing.tone === id}
            disabled={busy}
            onClick={() => onPick(id)}
            className="min-h-11 rounded-md border border-solid border-line px-3.5 text-sm text-ink hover:bg-surface-raised aria-pressed:border-accent-line aria-pressed:bg-accent-subtle aria-pressed:text-accent-hover sm:min-h-9"
          >
            {label}
          </button>
        ))}
      </div>
      {writing.tone === "like_me" && changed ? (
        <p className="mt-2 text-sm text-ink-muted">
          Like me: learnt from {changed} {changed === 1 ? "message" : "messages"} you changed.
        </p>
      ) : null}
    </section>
  );
}

function Sample({
  letter,
  tried,
  busy,
  onTry,
}: {
  letter: FounderSample | null;
  tried: boolean;
  busy: boolean;
  onTry: () => void;
}) {
  return (
    <section aria-labelledby="writing-sample" className="grid gap-2" aria-busy={busy}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="writing-sample" className="font-sans-semibold text-ink">
          {letter
            ? `The email to ${letter.name}${tried ? ", with these rules" : ""}`
            : "Your emails"}
        </h2>
        {letter ? (
          <span className="rounded-chip border border-line bg-surface-raised px-2 text-xs text-ink-muted">
            {wordCount(letter.body)} words
          </span>
        ) : null}
      </div>
      {letter ? (
        <div className="overflow-hidden rounded-card border border-line bg-surface shadow-sm">
          <p className="break-words border-b border-line px-5 py-3 text-sm">
            <span className="mr-3 text-ink-muted">To</span>
            <b className="text-ink">{letter.name}</b>{" "}
            <span className="text-ink-muted">{letter.role}</span>
          </p>
          <p className="break-words border-b border-line px-5 py-3 text-sm">
            <span className="mr-3 text-ink-muted">Subject</span>
            <b className="text-ink">{letter.subject}</b>
          </p>
          <p className="whitespace-pre-line break-words px-5 py-4 text-sm text-ink">
            {letter.body}
          </p>
        </div>
      ) : (
        <p className="text-sm text-ink-muted">No email is written yet.</p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="quiet"
          className="border-solid max-sm:h-11"
          loading={busy}
          onClick={onTry}
        >
          Write it with these rules
        </Button>
        <p className="text-sm text-ink-muted">Trying saves nothing and sends nothing.</p>
      </div>
    </section>
  );
}

function Learned({ writing }: { writing: FounderWriting }) {
  return (
    <section
      aria-labelledby="writing-learned"
      className="rounded-card border border-line bg-surface p-4"
    >
      <h2 id="writing-learned" className="font-sans-semibold text-ink">
        What your changes taught us
      </h2>
      {writing.learned.length ? (
        <ul className="mt-2 divide-y divide-line">
          {writing.learned.map((change) => (
            <li key={change.before} className="grid gap-1 py-3 text-sm">
              <s className="break-words text-ink-muted">{change.before}</s>
              {change.after ? (
                <p className="break-words font-sans-semibold text-ink">{change.after}</p>
              ) : null}
              <p className="text-ink-muted">
                {change.after ? "You changed this" : "You cut this"}{" "}
                {change.times === 1 ? "once" : `${change.times} times`}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-ink-muted">Edit an email and what you change shows here.</p>
      )}
    </section>
  );
}

function Page({ goalId, writing }: { goalId: string; writing: FounderWriting }) {
  const [saving, setSaving] = useState(false);
  const [trying, setTrying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tried, setTried] = useState<{ key: string; letter: FounderSample } | null>(null);
  // A try holds only for the rules and tone it was written with.
  const key = JSON.stringify([writing.rules, writing.tone]);
  const sample = tried?.key === key ? tried.letter : null;

  async function run(setBusy: (busy: boolean) => void, work: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (caught) {
      setError(message(caught));
    } finally {
      setBusy(false);
    }
  }
  const save = (change: Parameters<typeof saveWriting>[1]) =>
    void run(setSaving, () => saveWriting(goalId, change));

  return (
    <div className="grid min-w-0 grid-cols-1 items-start gap-4 lg:grid-cols-2">
      <div className="grid min-w-0 grid-cols-1 gap-4">
        {error ? <Notice boxed>{error}</Notice> : null}
        <WritingRulesCard
          rules={writing.rules}
          busy={saving}
          onSave={(rules) => save({ rules })}
          neverFriday={writing.never_friday}
          onFriday={(never_friday) => save({ never_friday })}
        />
        <Tones writing={writing} busy={saving} onPick={(tone) => save({ tone })} />
        <AddRuleCard rules={writing.rules} busy={saving} onSave={(rules) => save({ rules })} />
      </div>
      <div className="grid min-w-0 grid-cols-1 gap-4">
        <Sample
          letter={sample ?? writing.letter ?? null}
          tried={Boolean(sample)}
          busy={trying}
          onTry={() =>
            void run(setTrying, async () => {
              setTried({ key, letter: await writeSample(goalId, writing.rules, writing.tone) });
            })
          }
        />
        <Learned writing={writing} />
      </div>
    </div>
  );
}

function Loaded({ goalId }: { goalId: string }) {
  const state = useFounderWriting(goalId);
  if (state.status === "loading") {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2" role="status" aria-label="Loading">
        <Skeleton className="h-80 rounded-card" />
        <Skeleton className="h-80 rounded-card" />
      </div>
    );
  }
  if (state.status === "error") {
    return <ErrorBlock what="how you write" message={state.message} onRetry={state.reload} />;
  }
  return <Page goalId={goalId} writing={state.data} />;
}

export function FounderWritingPage() {
  const { active } = useGoals();
  return (
    <Screen>
      <PageHeader
        title="How we write"
        icon="pen"
        info="Rules every email follows. You can still change each one before it goes."
      />
      {active ? <Loaded goalId={active.id} /> : <Skeleton className="h-64 rounded-card" />}
    </Screen>
  );
}
