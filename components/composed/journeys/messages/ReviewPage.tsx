"use client";

import Link from "next/link";
import { useState } from "react";

import { EvidenceChip } from "@/components/composed/outreach/EvidenceChip";
import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { approveBatch, type WaitingDraft } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { invalidate } from "@/lib/data/use-live";
import { useLiveReview } from "@/lib/data/review";
import { draftKey, groupBySequence, summarize, type BatchSummary } from "@/lib/outreach/batch";

/** The drafts the agents and the person made. Each opens on its person's page, where it is
 * edited and sent; ticked ones can be approved together, which schedules them spread out. */
function LiveReview() {
  const { items, loaded } = useLiveReview();
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [done, setDone] = useState<BatchSummary | null>(null);

  const toggle = (d: WaitingDraft) =>
    setChosen((now) => {
      const next = new Set(now);
      const key = draftKey(d);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const approve = async () => {
    setBusy(true);
    setFailed(false);
    try {
      const token = await requireAccessToken();
      const results = [];
      for (const [step, people] of groupBySequence(items, chosen)) {
        results.push(await approveBatch(people, step, token));
      }
      setDone(summarize(results));
      setChosen(new Set());
      invalidate("review");
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  if (!loaded) return <p className="text-sm text-ink-muted">Loading your drafts…</p>;
  if (items.length === 0 && !done) {
    return (
      <EmptyBlock
        title="Nothing is waiting for you"
        action={
          <Button href="/messages" variant="quiet" size="sm">
            Open messages
          </Button>
        }
      >
        Drafts appear here when Inroad writes them for you.
      </EmptyBlock>
    );
  }
  const names = new Map(items.map((d) => [d.person_id, d.person_name]));
  return (
    <div>
      {done ? (
        <div role="status" className="mb-4 rounded-md border border-line p-4 text-sm">
          <p className="text-ink">
            {done.scheduled} scheduled, spread out so they do not leave all at once.
          </p>
          {done.skipped.length ? (
            <ul className="mt-2 list-disc pl-5 text-ink-muted">
              {done.skipped.map((s) => (
                <li key={s.person_id}>
                  {names.get(s.person_id) ?? "Someone"} was left out: {s.message}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
      {failed ? (
        <p role="alert" className="mb-4 text-sm text-danger">
          Could not schedule them just now. Nothing was sent. Try again in a moment.
        </p>
      ) : null}
      {items.length ? (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-ink-muted">
            {chosen.size ? `${chosen.size} ticked` : "Tick the ones you have read and agree with."}
          </p>
          <Button size="sm" disabled={!chosen.size || busy} onClick={() => void approve()}>
            {busy ? "Scheduling" : "Approve ticked"}
          </Button>
        </div>
      ) : null}
      <ul className="divide-y divide-line rounded-md border border-line bg-surface">
        {items.map((d) => (
          <li key={draftKey(d)} className="flex gap-3 p-4">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4 shrink-0"
              checked={chosen.has(draftKey(d))}
              onChange={() => toggle(d)}
              aria-label={`Approve the message to ${d.person_name}`}
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm text-ink">
                  <span className="font-sans-semibold">{d.person_name}</span>
                  {d.person_title ? (
                    <span className="text-ink-muted">, {d.person_title}</span>
                  ) : null}
                  {d.company_name || d.company_domain ? (
                    <span className="text-ink-muted"> at {d.company_name || d.company_domain}</span>
                  ) : null}
                </p>
                <span className="flex items-center gap-2 text-xs text-ink-muted">
                  <EvidenceChip evidence={d.evidence} />
                  {d.sequence_index === 0 ? "First message" : `Follow-up ${d.sequence_index}`}
                </span>
              </div>
              {d.subject ? (
                <p className="mt-2 text-sm font-sans-semibold text-ink">{d.subject}</p>
              ) : null}
              <p className="mt-1 line-clamp-3 whitespace-pre-wrap text-sm text-ink-muted">
                {d.body}
              </p>
              <div className="mt-3">
                <Button href={`/messages/${d.person_id}`} size="sm">
                  Read and send
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ReviewPage() {
  return (
    <Screen>
      <PageTitle
        title="Review"
        sub={
          <>
            Read each message before it goes. Approving schedules the ones you tick.{" "}
            <Link href="/messages" className="underline underline-offset-4">
              All messages
            </Link>
          </>
        }
      />
      <LiveReview />
    </Screen>
  );
}
