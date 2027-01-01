"use client";

import { Checkbox } from "./Checkbox";

export interface TickOption {
  id: string;
  label: string;
  checked: boolean;
  /** How many of the list it holds. */
  count: number;
}

/** A set of ticks in a filter panel, each with how much of the list it holds. */
export function TickGroup({
  label,
  options,
  total,
  note,
  onChange,
}: {
  label: string;
  options: TickOption[];
  total: number;
  note?: string;
  onChange: (id: string, on: boolean) => void;
}) {
  return (
    <fieldset className="grid gap-1">
      <legend className="mb-2 text-sm font-sans-semibold text-ink">{label}</legend>
      {options.map((option) => (
        <label
          key={option.id}
          className="flex min-h-9 cursor-pointer items-center gap-3 text-sm text-ink touch:min-h-11"
        >
          <Checkbox
            checked={option.checked}
            onChange={(event) => onChange(option.id, event.target.checked)}
          />
          <span className="min-w-0 flex-1">{option.label}</span>
          <svg
            aria-hidden
            viewBox="0 0 100 8"
            preserveAspectRatio="none"
            className="h-1 w-20 shrink-0 rounded-full bg-accent-subtle"
          >
            <rect
              width={total ? (option.count / total) * 100 : 0}
              height="8"
              className="fill-accent"
            />
          </svg>
          <span className="w-6 shrink-0 text-right tabular-nums text-ink-muted">
            {option.count}
          </span>
        </label>
      ))}
      {note ? <p className="text-sm text-ink-muted">{note}</p> : null}
    </fieldset>
  );
}
