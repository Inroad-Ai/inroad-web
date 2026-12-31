"use client";

import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import type { FounderCheck } from "@/lib/api-client/founder-fit";
import { tallyWords, type CheckTally } from "@/lib/founder/choosing";
import { importanceWords, KIND_HELP, MAX_CHECKS } from "@/lib/founder/fit";

import { AddCheck } from "./AddCheck";

/** "Your checks": what the founder wants to be true of a company, how much each counts, and how
 * many of their companies pass it. Nothing here saves. */
export function FounderChecks({
  checks,
  tallies,
  onChange,
}: {
  checks: FounderCheck[];
  tallies: CheckTally[];
  onChange: (next: FounderCheck[]) => void;
}) {
  const weigh = (id: string, importance: number) =>
    onChange(checks.map((each) => (each.id === id ? { ...each, importance } : each)));
  return (
    <Panel title="Your checks">
      <p className="-mt-1 text-sm text-ink-muted">
        Every company is held against these. The more a check counts, the more it moves the match.
      </p>
      {checks.length === 0 ? (
        <p className="mt-3 text-sm text-ink-muted">You have no checks. Add one below.</p>
      ) : (
        <ul className="mt-1 divide-y divide-line">
          {checks.map((check) => {
            const importance = check.importance ?? 3;
            const tally = tallyWords(tallies.find((each) => each.id === check.id));
            return (
              <li key={check.id} className="py-3">
                <div className="flex items-center justify-between gap-3">
                  <label
                    htmlFor={`check-${check.id}`}
                    className="min-w-0 flex-1 break-words text-sm font-sans-medium text-ink"
                  >
                    {check.label}
                  </label>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="max-sm:min-h-11"
                    aria-label={`Remove check: ${check.label}`}
                    onClick={() => onChange(checks.filter((each) => each.id !== check.id))}
                  >
                    Remove
                  </Button>
                </div>
                <div className="flex items-center gap-4">
                  <input
                    id={`check-${check.id}`}
                    type="range"
                    min={1}
                    max={4}
                    value={importance}
                    aria-valuetext={importanceWords(importance)}
                    aria-describedby={`check-${check.id}-means`}
                    className="h-11 min-w-0 flex-1 accent-accent sm:h-6"
                    onChange={(event) => weigh(check.id, Number(event.target.value))}
                  />
                  <span className="w-28 shrink-0 text-right text-sm text-accent-hover">
                    {importanceWords(importance)}
                  </span>
                </div>
                <p id={`check-${check.id}-means`} className="mt-1 text-xs text-ink-muted">
                  {KIND_HELP[check.kind]}
                  {check.words?.length ? ` Words: ${check.words.join(", ")}.` : ""}
                </p>
                {tally ? (
                  <p className="mt-0.5 text-xs text-ink">{`Your companies: ${tally}`}</p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
      {checks.length < MAX_CHECKS ? (
        <AddCheck checks={checks} onAdd={(check) => onChange([...checks, check])} />
      ) : (
        <p className="border-t border-line pt-3 text-sm text-ink-muted">
          You can have {MAX_CHECKS} checks. Remove one to add another.
        </p>
      )}
    </Panel>
  );
}
