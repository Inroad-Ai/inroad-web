"use client";

import { Checkbox } from "@/components/ui/Checkbox";

export function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

/** Tick-to-pick from a fixed list; past the limit the rest are disabled. */
export function Choices({
  legend,
  options,
  selected,
  limit,
  onChange,
}: {
  legend: string;
  options: { value: string; label: string }[];
  selected: string[];
  limit?: number;
  onChange: (next: string[]) => void;
}) {
  const full = limit !== undefined && selected.length >= limit;
  return (
    <fieldset>
      <legend className="text-sm font-sans-semibold text-ink">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
        {options.map((o) => {
          const on = selected.includes(o.value);
          return (
            <label key={o.value} className="flex items-center gap-2 text-sm text-ink">
              <Checkbox
                checked={on}
                disabled={!on && full}
                onChange={() => onChange(toggle(selected, o.value))}
              />
              {o.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
