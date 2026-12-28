"use client";

import { useState } from "react";

import { Ic } from "@/components/ui/kit";
import { alreadyGood, missingAnswers, type SiteAnswer } from "@/lib/founder/site-report";

/** What to add to the website, one open at a time. */
export function ReportFixes({ answers }: { answers: SiteAnswer[] }) {
  const fixes = missingAnswers(answers);
  const [open, setOpen] = useState<string | null>(fixes[0]?.id ?? null);
  const good = alreadyGood(answers);
  return (
    <section aria-labelledby="report-fixes" className="min-w-0 self-start">
      <h2 id="report-fixes" className="mb-2 font-sans-semibold text-ink">
        {fixes.length ? "Fix these first" : "A buyer can find all four answers"}
      </h2>
      <ol className="grid gap-2">
        {fixes.map((fix, index) => {
          const on = open === fix.id;
          return (
            <li
              key={fix.id}
              className={`rounded-card border bg-paper ${on ? "border-accent" : "border-line"}`}
            >
              <button
                type="button"
                aria-expanded={on}
                onClick={() => setOpen(on ? null : fix.id)}
                className="flex w-full items-center gap-3 rounded-card px-3 py-3 text-left text-sm"
              >
                <span
                  className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border border-accent ${
                    on ? "bg-accent text-on-ink" : "text-accent"
                  }`}
                >
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1 font-sans-semibold text-ink">{fix.title}</span>
                <Ic n={on ? "up" : "down"} size="s" />
              </button>
              {on ? <p className="px-3 pb-3 text-sm text-ink-muted">{fix.why}</p> : null}
            </li>
          );
        })}
      </ol>
      {good ? (
        <p className="mt-3 flex gap-2 text-sm text-ink-muted">
          <span className="text-success">
            <Ic n="check" size="s" />
          </span>
          {good}
        </p>
      ) : null}
    </section>
  );
}
