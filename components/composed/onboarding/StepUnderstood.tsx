"use client";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Panel } from "@/components/ui/Panel";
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
  summary,
  busy,
  error,
  onBack,
  onEdit,
  onConfirm,
}: {
  result: UnderstandResult;
  /** One plain sentence from the conversation about who they are and what they want. */
  summary?: string;
  busy: boolean;
  error: string | null;
  onBack: () => void;
  /** Takes the person back to the step where they wrote their answers. */
  onEdit: () => void;
  onConfirm: () => void;
}) {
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
          <Button loading={busy} onClick={onConfirm}>
            Confirm and continue
          </Button>
        </>
      }
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section>
          <h1 className="text-balance text-3xl font-sans-bold tracking-tight text-ink">
            Here is how we understood you
          </h1>
          {summary ? (
            <div className="mt-5">
              <Panel tone="accent">
                <p className="text-base text-ink">{summary}</p>
              </Panel>
            </div>
          ) : null}
          <p className="mt-4 text-sm text-ink-muted">
            Check each line. Use Edit to go back and change what you wrote.
          </p>
          {rows.length ? (
            <ul className="mt-6 divide-y divide-line rounded-card border border-line bg-surface shadow-sm">
              {rows.map((row) => (
                <Row key={row.label} row={row} onEdit={onEdit} />
              ))}
            </ul>
          ) : (
            <div className="mt-6 rounded-card border border-line bg-surface px-4 py-4">
              <p className="text-sm text-ink">
                We could not pick out any details from what you wrote. Add a sentence or two, or
                continue and fill in your profile later.
              </p>
              <Button variant="quiet" size="sm" className="mt-3" onClick={onEdit}>
                Add more
              </Button>
            </div>
          )}
          {error ? (
            <Notice boxed className="mt-6">
              {error}
            </Notice>
          ) : null}
        </section>
        <aside className="grid content-start gap-7 rounded-card bg-surface-raised p-5">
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
