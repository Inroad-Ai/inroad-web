import { Fragment } from "react";

import { barSpan, formatFigure, type AskChart } from "@/lib/ask/visuals";

import { SERIES_FILLS, SeriesKey } from "./SeriesKey";

/** Bars that run to the right, with each name and figure written out beside its bar. */
export function AskBars({ chart }: { chart: AskChart }) {
  const all = chart.series.flatMap((s) => s.values).filter((v) => v !== null);
  return (
    <>
      <SeriesKey names={chart.series.map((s) => s.name)} />
      <dl className="grid grid-cols-bars items-center gap-x-3 gap-y-2.5 text-sm">
        {chart.labels.map((label, at) => (
          <Fragment key={at}>
            <dt className="break-words text-ink">{label}</dt>
            <dd className="grid min-w-0 gap-0.5">
              {chart.series.map((s, i) => {
                const value = s.values[at];
                const span = value === null ? null : barSpan(value, all);
                return (
                  <span key={i} className="flex items-center gap-3">
                    <span
                      aria-hidden
                      className={`relative min-w-0 flex-1 overflow-hidden rounded-r-chip bg-surface-raised ${
                        chart.series.length > 1 ? "h-3" : "h-5"
                      }`}
                    >
                      {span ? (
                        <span
                          className={`absolute inset-y-0 ${value! < 0 ? "rounded-l-chip" : "rounded-r-chip"} ${SERIES_FILLS[i]}`}
                          style={{ left: `${span.start * 100}%`, width: `${span.size * 100}%` }}
                        />
                      ) : null}
                    </span>
                    <span className="w-20 shrink-0 text-right tabular-nums text-ink">
                      {chart.series.length > 1 ? <span className="sr-only">{s.name}: </span> : null}
                      {value === null ? "Not known" : formatFigure(value, chart.unit)}
                    </span>
                  </span>
                );
              })}
            </dd>
          </Fragment>
        ))}
      </dl>
    </>
  );
}
