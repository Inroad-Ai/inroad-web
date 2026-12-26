"use client";

import Link from "next/link";
import { useState } from "react";

import { EvidenceChip } from "@/components/composed/outreach/EvidenceChip";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { approveBatch, type WaitingDraft } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { useLiveReview } from "@/lib/data/review";
import { useFromAccount } from "@/lib/data/sending";
import { invalidate } from "@/lib/data/use-live";
import { draftKey, groupBySequence, summarize, type BatchSummary } from "@/lib/outreach/batch";

/** Ticked drafts are approved together, which schedules them spread out. */
export function ApproveMany({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { items } = useLiveReview();
  const from = useFromAccount();
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [done, setDone] = useState<BatchSummary | null>(null);
  const [names, setNames] = useState<ReadonlyMap<string, string>>(new Map());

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
    setNames(new Map(items.map((d) => [d.person_id, d.person_name])));
    try {
      const token = await requireAccessToken();
      const results = [];
      for (const [step, people] of groupBySequence(items, chosen)) {
        results.push(await approveBatch(people, step, token));
      }
      setDone(summarize(results));
      setChosen(new Set());
      invalidate("review");
      invalidate("threads");
      invalidate("scheduled-sends");
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Approve several">
      {done ? (
        <div role="status" className="mb-4 rounded-md border border-line p-4 text-sm">
          <p className="text-ink">
            {done.scheduled} scheduled, spread out so they do not leave all at once. You can cancel
            them under{" "}
            <Link href="/settings#sending" className="underline" onClick={onClose}>
              Waiting to go out
            </Link>
            .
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
            {chosen.size
              ? `${chosen.size} ticked. They go ${from}.`
              : "Tick the ones you have read and agree with."}
          </p>
          <Button size="sm" disabled={!chosen.size || busy} onClick={() => void approve()}>
            {busy ? "Scheduling" : "Approve ticked"}
          </Button>
        </div>
      ) : null}
      <ul className="max-h-[60vh] divide-y divide-line overflow-y-auto rounded-md border border-line">
        {items.map((d) => (
          <li key={draftKey(d)} className="flex gap-3 p-3">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4 shrink-0"
              checked={chosen.has(draftKey(d))}
              onChange={() => toggle(d)}
              aria-label={`Approve the message to ${d.person_name}`}
            />
            <div className="min-w-0 flex-1 text-sm">
              <p className="text-ink">
                <span className="font-sans-semibold">{d.person_name}</span>
                {d.company_name || d.company_domain ? (
                  <span className="text-ink-muted"> at {d.company_name || d.company_domain}</span>
                ) : null}
              </p>
              <p className="break-all text-xs text-ink-muted">
                {d.email ? `To ${d.email}` : "No email address yet"}
              </p>
              <p className="flex items-center gap-2 text-xs text-ink-muted">
                <EvidenceChip evidence={d.evidence} />
                {d.sequence_index === 0 ? "First message" : `Follow-up ${d.sequence_index}`}
              </p>
              {d.subject ? <p className="mt-1 font-sans-semibold text-ink">{d.subject}</p> : null}
              <p className="mt-1 whitespace-pre-wrap break-words text-ink-muted">{d.body}</p>
              <Link
                href={`/messages/new?person=${d.person_id}`}
                className="mt-1 inline-block underline underline-offset-4"
                onClick={onClose}
              >
                Read it
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
