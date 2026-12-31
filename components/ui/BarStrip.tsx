"use client";

import { useState } from "react";

export interface StripBar {
  key: string;
  /** What the bar covers, such as a day. */
  label: string;
  value: number;
  /** A second amount on top of the first, such as the ones that failed. */
  extra?: number;
  /** The amounts in words, for the line above the bars and screen readers. */
  text: string;
}

/** Amounts over time as bars that can be pressed, with the one under the pointer read out
 * above them. Pressing a bar chooses it; pressing it again lets go. */
export function BarStrip({
  bars,
  label,
  hint,
  chosen,
  onChoose,
}: {
  bars: StripBar[];
  /** Names the chart for screen readers. */
  label: string;
  /** Shown above the bars while none is pointed at. */
  hint: string;
  chosen: string | null;
  onChoose: (key: string | null) => void;
}) {
  const [over, setOver] = useState<string | null>(null);
  const top = Math.max(1, ...bars.map((bar) => bar.value + (bar.extra ?? 0)));
  const read = bars.find((bar) => bar.key === (over ?? chosen));
  const leave = (key: string) => setOver((now) => (now === key ? null : now));
  const height = (amount: number) => ({ height: `${(amount / top) * 100}%` });
  const middle = Math.floor((bars.length - 1) / 2);
  return (
    <div role="group" aria-label={label}>
      <p className="min-h-5 text-sm text-ink-muted">
        {read ? (
          <>
            <span className="font-sans-semibold text-ink">{read.label}</span> {read.text}
          </>
        ) : (
          hint
        )}
      </p>
      <div className="mt-3 flex gap-2">
        <div
          aria-hidden
          className="flex shrink-0 flex-col justify-between text-right text-xs tabular-nums text-ink-muted"
        >
          <span>{top}</span>
          <span>0</span>
        </div>
        <div className="flex h-36 min-w-0 flex-1 items-stretch border-b border-t border-line">
          {bars.map((bar) => (
            <button
              key={bar.key}
              type="button"
              aria-pressed={chosen === bar.key}
              aria-label={`${bar.label}: ${bar.text}`}
              onClick={() => onChoose(chosen === bar.key ? null : bar.key)}
              onMouseEnter={() => setOver(bar.key)}
              onMouseLeave={() => leave(bar.key)}
              onFocus={() => setOver(bar.key)}
              onBlur={() => leave(bar.key)}
              className={`flex min-w-0 flex-1 flex-col justify-end gap-0.5 px-px transition-colors duration-fast hover:bg-surface-raised ${
                chosen === bar.key ? "bg-accent-subtle" : ""
              }`}
            >
              {bar.extra ? (
                <span
                  className="mx-auto block min-h-0.5 w-full max-w-6 rounded-t-sm bg-error"
                  style={height(bar.extra)}
                />
              ) : null}
              {bar.value ? (
                <span
                  className={`mx-auto block min-h-0.5 w-full max-w-6 bg-accent ${bar.extra ? "" : "rounded-t-sm"}`}
                  style={height(bar.value)}
                />
              ) : null}
            </button>
          ))}
        </div>
      </div>
      <div aria-hidden className="mt-1 flex justify-between pl-5 text-xs text-ink-muted">
        {bars.length > 2 ? (
          <>
            <span>{bars[0].label}</span>
            <span className="max-sm:hidden">{bars[middle].label}</span>
          </>
        ) : null}
        <span>{bars[bars.length - 1]?.label}</span>
      </div>
    </div>
  );
}
