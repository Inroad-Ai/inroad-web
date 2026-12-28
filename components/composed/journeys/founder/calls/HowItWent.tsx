"use client";

import { useState } from "react";

import { CallCard } from "@/components/composed/call/CallCard";
import { PromiseRows, type Row } from "@/components/composed/call/PromiseRows";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Textarea } from "@/components/ui/Textarea";
import { LostReason } from "@/components/composed/journeys/founder/deals/LostReason";
import { outcomeBody } from "@/lib/data/calls";
import { MAX_NOTES } from "@/lib/data/conversations";
import { saveOutcome, saveResult, summarise } from "@/lib/data/founder-calls";
import { contactName } from "@/lib/founder/calls";
import type { DealResult, FounderCall } from "@/lib/founder/calls-api";

const ANSWERS: { value: DealResult; label: string }[] = [
  { value: "won", label: "They said yes" },
  { value: "not_yet", label: "Not yet" },
  { value: "no", label: "They said no" },
];

/** How did it go: the notes, what we suggest from them, and what they decided. */
export function HowItWent({
  goalId,
  call,
  prepHref,
}: {
  goalId: string;
  call: FounderCall;
  prepHref: string;
}) {
  const meeting = call.meeting;
  const [notes, setNotes] = useState(meeting?.notes ?? "");
  const [rows, setRows] = useState<Row[]>(() =>
    (meeting?.promises ?? []).map((promise, key) => ({
      ...promise,
      done: promise.done ?? false,
      by: promise.by ?? "you",
      key,
    })),
  );
  const [nextStep, setNextStep] = useState(meeting?.next_step ?? "");
  const [quote, setQuote] = useState(meeting?.quote ?? null);
  const [remember, setRemember] = useState(meeting?.remember ?? []);
  const [result, setResult] = useState<DealResult | null>(call.deal?.result ?? null);
  const [agreed, setAgreed] = useState(call.deal?.agreed ?? "");
  const [reason, setReason] = useState(call.deal?.lost_reason ?? "");
  const [busy, setBusy] = useState<"suggest" | "save" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const first = contactName(call);

  async function run(kind: "suggest" | "save", work: () => Promise<void>) {
    setBusy(kind);
    setError(null);
    setNote(null);
    try {
      await work();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
    } finally {
      setBusy(null);
    }
  }

  const suggest = () =>
    run("suggest", async () => {
      const summary = await summarise(goalId, call.person_id, notes.trim());
      setRows((now) => {
        const have = new Set(now.map((row) => row.text.toLowerCase()));
        const start = Math.max(-1, ...now.map((row) => row.key)) + 1;
        const added = (summary.promises ?? [])
          .filter((promise) => !have.has(promise.text.toLowerCase()))
          .map((promise, i) => ({
            ...promise,
            done: false,
            by: promise.by ?? ("you" as const),
            key: start + i,
          }));
        return [...now, ...added];
      });
      // Their own words stay; a suggestion only fills an empty box.
      if (summary.next_step) setNextStep((now) => now || (summary.next_step ?? ""));
      if (summary.quote) setQuote(summary.quote);
      if (summary.remember?.length) setRemember(summary.remember);
      setNote("Check these and change what is wrong. Nothing is saved yet.");
    });

  const save = () =>
    run("save", async () => {
      // Only words about the call mark it as held: a yes can also come by email.
      if (meeting && (notes.trim() || nextStep.trim() || rows.length)) {
        await saveOutcome(
          goalId,
          call.person_id,
          outcomeBody({ notes, promises: rows, nextStep, quote, remember }),
        );
      }
      if (result) {
        await saveResult(
          goalId,
          call.person_id,
          result,
          result === "won" ? agreed : null,
          result === "no" ? reason : undefined,
        );
      }
      setNote("Saved.");
    });

  return (
    <div className="mx-auto grid w-full max-w-reading gap-4">
      {meeting ? (
        <>
          <CallCard title={`How did it go with ${call.name}?`}>
            <Field label="Your notes" htmlFor="call-notes" hint="Only you see these.">
              <Textarea
                id="call-notes"
                maxLength={MAX_NOTES}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
              />
            </Field>
            <Button
              type="button"
              variant="quiet"
              className="border-solid mt-3 max-sm:h-11"
              loading={busy === "suggest"}
              disabled={!notes.trim() || busy !== null}
              onClick={() => void suggest()}
            >
              Suggest what was promised
            </Button>
          </CallCard>
          <CallCard title="Promises">
            <PromiseRows rows={rows} name={first} onChange={setRows} />
          </CallCard>
          <Field label="Next step (optional)" htmlFor="next-step">
            <Input
              id="next-step"
              value={nextStep}
              onChange={(event) => setNextStep(event.target.value)}
            />
          </Field>
          {quote ? (
            <CallCard title="Worth keeping">
              <div className="flex items-center gap-3 text-sm">
                <span className="min-w-0 flex-1 break-words text-ink">
                  {first} said: “{quote}”
                </span>
                <Button type="button" size="xs" variant="ghost" onClick={() => setQuote(null)}>
                  Leave it out
                </Button>
              </div>
            </CallCard>
          ) : null}
        </>
      ) : (
        <CallCard title="No call time saved">
          <p className="mb-3 text-sm text-ink-muted">
            Add the time of the call to keep notes about it. You can still say what they decided.
          </p>
          <Button href={prepHref} variant="quiet" className="border-solid max-sm:h-11">
            Add the time
          </Button>
        </CallCard>
      )}
      <CallCard title="Did they say yes?">
        <div role="radiogroup" aria-label="Did they say yes?" className="flex flex-wrap gap-2">
          {ANSWERS.map((answer) => (
            <label
              key={answer.value}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-line-strong px-3 text-sm text-ink has-[:checked]:border-accent has-[:checked]:bg-accent-subtle"
            >
              <input
                type="radio"
                name="result"
                value={answer.value}
                checked={result === answer.value}
                onChange={() => setResult(answer.value)}
              />
              {answer.label}
            </label>
          ))}
        </div>
        {result === "no" ? (
          <div className="mt-3">
            <p className="mb-1 text-sm text-ink">Why did they say no? (optional)</p>
            <LostReason name={first} value={reason} onChange={setReason} />
          </div>
        ) : null}
        {result === "won" ? (
          <div className="mt-3">
            <Field
              label="What did they agree to? (optional)"
              htmlFor="agreed"
              hint="For example a price a month or a trial."
            >
              <Input
                id="agreed"
                maxLength={300}
                value={agreed}
                onChange={(event) => setAgreed(event.target.value)}
              />
            </Field>
          </div>
        ) : null}
      </CallCard>
      {error ? <Notice boxed>{error}</Notice> : null}
      {note ? <Notice tone="neutral">{note}</Notice> : null}
      <div>
        <Button
          type="button"
          className="max-sm:h-11"
          loading={busy === "save"}
          disabled={busy !== null || (!result && !(meeting && notes.trim()))}
          onClick={() => void save()}
        >
          Save
        </Button>
      </div>
    </div>
  );
}
