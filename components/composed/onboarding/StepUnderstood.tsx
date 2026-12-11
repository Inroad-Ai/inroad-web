"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Provenance } from "@/components/ui/Provenance";
import type { UnderstandResult, UnderstandRow } from "@/lib/api-client/pending-paths";

import { OnboardingFrame } from "./OnboardingFrame";

function Row({ row, onEdit }: { row: UnderstandRow; onEdit: () => void }) {
  return (
    <li className="flex flex-wrap items-center gap-3 px-4 py-3">
      <span className="w-28 shrink-0 text-sm text-ink-muted">{row.label}</span>
      <span className="min-w-0 flex-1 text-sm text-ink">{row.value}</span>
      <Provenance kind={row.source === "told" ? "told" : "inferred"} />
      <Button variant="ghost" size="xs" aria-label={`Edit ${row.label}`} onClick={onEdit}>
        Edit
      </Button>
    </li>
  );
}

export function StepUnderstood({
  result,
  busy,
  error,
  onBack,
  onEdit,
  onConfirm,
}: {
  result: UnderstandResult;
  busy: boolean;
  error: string | null;
  onBack: () => void;
  /** Takes the person back to the step where they wrote their answers. */
  onEdit: () => void;
  onConfirm: () => void;
}) {
  const needs = result.confirm;
  const [answer, setAnswer] = useState<"yes" | "change" | null>(null);
  const [changed, setChanged] = useState(needs?.value ?? "");
  const blocked = needs !== null && answer === null;
  const rows = [...result.about, ...result.goal].filter((row) => row.value !== "Not stated");

  return (
    <OnboardingFrame
      step={3}
      width="wide"
      footer={
        <>
          <Button variant="ghost" onClick={onBack}>
            Back
          </Button>
          <Button loading={busy} disabled={blocked} onClick={onConfirm}>
            Confirm and continue
          </Button>
        </>
      }
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section>
          <h1 className="text-balance font-display text-title text-ink">
            Here is how we understood you
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Check each line. Use Edit to go back and change what you wrote.
          </p>
          <ul className="mt-6 divide-y divide-line rounded-md border border-line bg-surface">
            {rows.map((row) => (
              <Row key={row.label} row={row} onEdit={onEdit} />
            ))}
          </ul>
          {needs ? (
            <div className="mt-6 rounded-md border border-signal-amber/40 bg-signal-amber-subtle p-4">
              <p className="text-xs font-sans-semibold uppercase tracking-wide text-amber-ink">
                Needs your confirmation
              </p>
              <p className="mt-2 text-sm text-ink">{needs.question}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant={answer === "yes" ? "primary" : "quiet"}
                  onClick={() => setAnswer("yes")}
                >
                  Yes
                </Button>
                <Button
                  size="sm"
                  variant={answer === "change" ? "primary" : "quiet"}
                  onClick={() => setAnswer("change")}
                >
                  Change
                </Button>
                {answer === "change" ? (
                  <Input
                    aria-label={needs.label}
                    className="max-w-56"
                    value={changed}
                    onChange={(e) => setChanged(e.target.value)}
                  />
                ) : null}
              </div>
            </div>
          ) : null}
          {error ? (
            <Notice boxed className="mt-6">
              {error}
            </Notice>
          ) : null}
        </section>
        <aside className="grid content-start gap-7">
          <div>
            <h2 className="text-sm font-sans-semibold text-ink">What this means</h2>
            <p className="mt-2 text-sm text-ink-muted">{result.meaning}</p>
          </div>
          <div>
            <h2 className="text-sm font-sans-semibold text-ink">Sources used</h2>
            <p className="mt-2 text-sm text-ink-muted">
              Only what you wrote in the last step and the public pages you confirmed.
            </p>
          </div>
          <div>
            <h2 className="text-sm font-sans-semibold text-ink">Not inferred, by rule</h2>
            <p className="mt-2 text-sm text-ink-muted">
              Age, gender, ethnicity, religion, health and family. We never guess these.
            </p>
          </div>
        </aside>
      </div>
    </OnboardingFrame>
  );
}
