import { CallCard } from "@/components/composed/call/CallCard";
import { kindLine } from "@/lib/founder/calls";
import type { FounderLearnt } from "@/lib/founder/calls-api";

/** What this yes taught, only from what is saved: why we chose them, what the founder noted
 * from the call, and how each kind of customer has answered. */
export function WhatWeLearnt({ learnt }: { learnt: FounderLearnt }) {
  const { why_chosen: why, mattered = [], kinds = [], has_notes: hasNotes } = learnt;
  const rows = [
    ...(why ? [{ key: "why", title: "Why we chose them", detail: why }] : []),
    ...mattered.map((point, index) => ({
      key: `point-${index}`,
      title: point.title,
      detail: point.detail ?? "From your call notes",
    })),
    ...kinds.map((kind) => ({
      key: `kind-${kind.kind}`,
      title: kind.kind,
      detail: kindLine(kind),
    })),
  ];
  return (
    <CallCard title="What we learnt">
      {rows.length ? (
        <ul className="divide-y divide-line">
          {rows.map((row) => (
            <li key={row.key} className="break-words py-2 text-sm first:pt-0">
              <span className="block font-sans-semibold text-ink">{row.title}</span>
              <span className="block text-ink-muted">{row.detail}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {mattered.length ? null : (
        <p className="mt-2 text-sm text-ink-muted">
          {hasNotes
            ? "Your call notes have nothing marked to remember yet."
            : "No call notes are saved for them, so we cannot say what mattered to them."}
        </p>
      )}
    </CallCard>
  );
}
