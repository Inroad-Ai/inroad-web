"use client";

import { useState } from "react";

import { ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Skeleton } from "@/components/ui/Skeleton";
import { Textarea } from "@/components/ui/Textarea";
import type { Introduction, IntroLength } from "@/lib/api-client/meet-people";
import {
  actionError,
  saveMyIntroduction,
  useIntroduction,
  writeMyIntroduction,
} from "@/lib/data/meet-people";

import { MeetGate } from "./MeetGate";

const LENGTHS: { id: IntroLength; label: string; hint: string }[] = [
  { id: "one_line", label: "One line", hint: "In a message" },
  { id: "two_lines", label: "Two lines", hint: "At an event" },
  { id: "half_minute", label: "Half a minute", hint: "In a call" },
];

function Body({ goalId, intro }: { goalId: string; intro: Introduction }) {
  // Only what she has typed and not saved; the rest follows the server.
  const [typed, setTyped] = useState<Partial<Record<IntroLength, string>>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const written = LENGTHS.some(({ id }) => intro[id]);

  async function run(id: string, work: () => Promise<void>) {
    setBusy(id);
    setError(null);
    setNote(null);
    try {
      await work();
    } catch (caught) {
      setError(actionError(caught));
    } finally {
      setBusy(null);
    }
  }

  const write = (replace: boolean) =>
    run("write", async () => {
      await writeMyIntroduction(goalId, replace);
      if (replace) setTyped({});
      setConfirming(false);
    });

  const save = (id: IntroLength, value: string) =>
    run(id, async () => {
      await saveMyIntroduction(goalId, { [id]: value });
      setTyped((now) => {
        const next = { ...now };
        delete next[id];
        return next;
      });
      setNote("Saved.");
    });

  async function copy(value: string) {
    setError(null);
    try {
      await navigator.clipboard.writeText(value);
      setNote("Copied.");
    } catch {
      setNote("Could not copy. Select the words and copy them yourself.");
    }
  }

  return (
    <div className="grid max-w-3xl gap-4">
      {intro.facts_changed ? (
        <Panel tone="accent">
          <p className="text-sm text-ink">Your facts changed. Write it again?</p>
          <p className="text-sm text-ink-muted">Words you changed yourself stay as they are.</p>
          <div className="mt-3">
            <Button
              size="sm"
              loading={busy === "write"}
              disabled={busy !== null}
              onClick={() => void write(false)}
            >
              Write it again
            </Button>
          </div>
        </Panel>
      ) : null}
      {!written ? (
        <div className="grid justify-items-start gap-3">
          <p className="text-sm text-ink-muted">
            A short, true answer to what you do, in three lengths, from facts you confirmed.
          </p>
          <Button
            size="sm"
            loading={busy === "write"}
            disabled={busy !== null}
            onClick={() => void write(false)}
          >
            Write it
          </Button>
        </div>
      ) : null}
      {LENGTHS.map(({ id, label, hint }) => {
        const value = typed[id] ?? intro[id] ?? "";
        return (
          <Panel key={id}>
            <Field label={label} htmlFor={`intro-${id}`} hint={hint}>
              <Textarea
                id={`intro-${id}`}
                value={value}
                onChange={(event) => setTyped((now) => ({ ...now, [id]: event.target.value }))}
              />
            </Field>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="quiet"
                loading={busy === id}
                disabled={busy !== null || typed[id] === undefined || !value.trim()}
                onClick={() => void save(id, value.trim())}
              >
                Save
              </Button>
              <Button
                size="sm"
                variant="quiet"
                disabled={!value.trim()}
                onClick={() => void copy(value)}
              >
                Copy
              </Button>
              {intro.edited.includes(id) ? (
                <span className="text-xs text-ink-muted">Your own words</span>
              ) : null}
            </div>
          </Panel>
        );
      })}
      {error ? <Notice boxed>{error}</Notice> : null}
      {note ? <Notice tone="neutral">{note}</Notice> : null}
      <div className="flex flex-wrap gap-2">
        {written ? (
          <Button
            size="sm"
            variant="quiet"
            loading={busy === "write"}
            disabled={busy !== null}
            onClick={() => void write(false)}
          >
            Write again
          </Button>
        ) : null}
        {intro.edited.length && !confirming ? (
          <Button size="sm" variant="ghost" onClick={() => setConfirming(true)}>
            Replace my own words too
          </Button>
        ) : null}
        {confirming ? (
          <>
            <Button
              size="sm"
              variant="quiet"
              disabled={busy !== null}
              onClick={() => void write(true)}
            >
              Yes, replace them
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>
              Keep them
            </Button>
          </>
        ) : null}
      </div>
    </div>
  );
}

function Loaded({ goalId }: { goalId: string }) {
  const state = useIntroduction(goalId);
  if (state.status === "loading") return <Skeleton className="h-64" />;
  if (state.status === "error") {
    return <ErrorBlock what="your introduction" message={state.message} onRetry={state.reload} />;
  }
  return <Body goalId={goalId} intro={state.data} />;
}

export function IntroductionPage() {
  return (
    <Screen>
      <PageHeader
        title="Your introduction"
        icon="user"
        info="What you say when someone asks what you do."
      />
      <MeetGate>{(goal) => <Loaded key={goal.id} goalId={goal.id} />}</MeetGate>
    </Screen>
  );
}
