"use client";

import { Select } from "@/components/ui/Select";
import type { FounderRun } from "@/lib/api-client/client";
import { searchOptions } from "@/lib/founder/searches";

/** Shows all searches together or one of them. Hidden until there is a second search. */
export function SearchPicker({
  run,
  value,
  onChange,
}: {
  run: FounderRun;
  value: string;
  onChange: (next: string) => void;
}) {
  if ((run.searches ?? []).length < 2) return null;
  return (
    <label className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
      Show
      <Select value={value} onChange={(event) => onChange(event.target.value)}>
        {searchOptions(run).map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </Select>
    </label>
  );
}
