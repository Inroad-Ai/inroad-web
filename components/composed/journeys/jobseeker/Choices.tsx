"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { usePhone } from "@/hooks/useNarrow";

const FIRST_SHOWN_PHONE = 6;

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
  const phone = usePhone();
  const [all, setAll] = useState(false);
  // A long list would push the profile itself off a phone. What is ticked always shows.
  const shown =
    phone && !all
      ? options.filter((o, index) => index < FIRST_SHOWN_PHONE || selected.includes(o.value))
      : options;
  const more = options.length - shown.length;
  return (
    <fieldset>
      <legend className="text-sm font-sans-semibold text-ink">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 max-sm:grid max-sm:grid-cols-2 max-sm:gap-y-0">
        {shown.map((o) => {
          const on = selected.includes(o.value);
          return (
            <label
              key={o.value}
              className="flex items-center gap-2 text-sm text-ink max-sm:min-h-11"
            >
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
      {more > 0 ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="max-sm:-ml-3 max-sm:h-11"
          onClick={() => setAll(true)}
        >
          Show {more} more
        </Button>
      ) : null}
    </fieldset>
  );
}
