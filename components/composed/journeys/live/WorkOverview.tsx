"use client";

import { useState } from "react";

import { BarStrip } from "@/components/ui/BarStrip";
import { Tabs } from "@/components/ui/Tabs";
import { useElementWidth } from "@/hooks/useElementWidth";
import type { WorkStats } from "@/lib/api-client/client";
import { RANGES, workBars, workTotals, type WorkQuery, type WorkRange } from "@/lib/work/history";

// A bar needs this much room to be pressed with a finger.
const BAR_PX = 24;

function Total({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="flex min-w-0 flex-col-reverse justify-end">
      <dt className="text-sm text-ink-muted">{label}</dt>
      <dd className="text-2xl font-sans-semibold tabular-nums text-ink">{value}</dd>
    </div>
  );
}

/** What the searches of a period came to, and when they ran. */
export function WorkOverview({
  stats,
  journey,
  query,
  onChange,
}: {
  stats: WorkStats;
  journey: string;
  query: WorkQuery;
  onChange: (patch: Partial<WorkQuery>) => void;
}) {
  const totals = workTotals(stats, journey);
  const [measure, setMeasure] = useState<"found" | "runs">(totals.foundLabel ? "found" : "runs");
  const [room, width] = useElementWidth<HTMLDivElement>();
  const found = measure === "found" && totals.foundLabel !== null;
  const bars = workBars(stats.days, Math.max(7, Math.floor((width || 320) / BAR_PX)));
  const noun = (totals.foundLabel ?? "").split(" ")[0].toLowerCase();

  return (
    <section
      aria-label="What your searches did"
      className="grid gap-5 rounded-card border border-line bg-surface p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-sans-semibold text-ink">What your searches did</h2>
        <Tabs
          items={RANGES.map((days) => ({ id: String(days), label: `${days} days` }))}
          activeId={String(query.days)}
          onChange={(id) => onChange({ days: Number(id) as WorkRange, from: "", to: "" })}
        />
      </div>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
        {totals.foundLabel ? <Total value={totals.found} label={totals.foundLabel} /> : null}
        <Total value={totals.finished} label="Finished" />
        <Total value={totals.failed} label="Did not finish" />
        <Total value={totals.usual ?? "None yet"} label="Usual time a search takes" />
      </dl>
      <div ref={room} className="grid min-w-0 gap-3 border-t border-line pt-4">
        {totals.foundLabel ? (
          <Tabs
            variant="underline"
            items={[
              { id: "found", label: totals.foundLabel },
              { id: "runs", label: "Work done" },
            ]}
            activeId={measure}
            onChange={(id) => setMeasure(id as "found" | "runs")}
          />
        ) : null}
        <BarStrip
          label={found ? `${totals.foundLabel} by day` : "Work done by day"}
          hint="Press a bar to see only what ran then."
          bars={bars.map((bar) => ({
            key: bar.from,
            label: bar.label,
            value: found ? bar.found : bar.completed,
            extra: found ? 0 : bar.failed,
            text: found
              ? `${bar.found} ${noun} found`
              : `${bar.completed} finished${bar.failed ? `, ${bar.failed} did not` : ""}`,
          }))}
          chosen={query.from || null}
          onChoose={(key) => {
            const bar = bars.find((one) => one.from === key);
            onChange({ from: bar?.from ?? "", to: bar?.to ?? "" });
          }}
        />
        {!found && totals.failed > 0 ? (
          <p className="flex flex-wrap gap-x-4 text-xs text-ink-muted">
            <span className="flex items-center gap-1.5">
              <span aria-hidden className="h-2.5 w-2.5 rounded-sm bg-accent" /> Finished
            </span>
            <span className="flex items-center gap-1.5">
              <span aria-hidden className="h-2.5 w-2.5 rounded-sm bg-error" /> Did not finish
            </span>
          </p>
        ) : null}
      </div>
    </section>
  );
}
