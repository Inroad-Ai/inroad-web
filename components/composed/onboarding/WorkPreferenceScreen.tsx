"use client";

import { useState } from "react";

import { Notice } from "@/components/ui/Notice";
import { SelectableCard } from "@/components/ui/SelectableCard";
import {
  WORK_PREFERENCE_OPTIONS,
  type RegionOption,
  type WorkPreferenceOption,
} from "@/lib/onboarding";

import { RegionPicker } from "../profile/RegionPicker";

import { StepFooter } from "./StepFooter";
import { StepHeading } from "./StepHeading";

/** The backend searches this many relocation regions per scan. */
const MAX_SEARCHED_REGIONS = 4;

export function WorkPreferenceScreen({
  selected,
  onChange,
  regions,
  onRegionsChange,
  onNext,
  onBack,
}: {
  selected: WorkPreferenceOption[];
  onChange: (next: WorkPreferenceOption[]) => void;
  regions: RegionOption[];
  onRegionsChange: (next: RegionOption[]) => void;
  onNext: () => void;
  onBack?: () => void;
}) {
  const [touched, setTouched] = useState(false);
  const valid = selected.length > 0;

  function toggle(option: WorkPreferenceOption) {
    onChange(
      selected.includes(option)
        ? selected.filter((value) => value !== option)
        : [...selected, option],
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setTouched(true);
        if (valid) onNext();
      }}
    >
      <StepHeading title="How do you want to work?">
        This narrows which companies we search for. Pick as many as apply.
      </StepHeading>

      <div className="mt-7 grid gap-3 sm:grid-cols-2">
        {WORK_PREFERENCE_OPTIONS.map((option, index) => (
          <SelectableCard
            key={option.value}
            selected={selected.includes(option.value)}
            onClick={() => toggle(option.value)}
            autoFocus={index === 0}
          >
            <span className="block font-display text-lg font-sans-semibold tracking-heading">
              {option.label}
            </span>
            <span className="mt-1 block text-sm text-ink-muted">{option.description}</span>
          </SelectableCard>
        ))}
      </div>

      {touched && !valid ? <Notice className="mt-3">Pick at least one.</Notice> : null}

      {selected.includes("relocation") ? (
        <div className="mt-7">
          <RegionPicker selected={regions} onChange={onRegionsChange} />
          {regions.length > MAX_SEARCHED_REGIONS ? (
            <p className="mt-3 text-sm text-ink-muted">
              We search {MAX_SEARCHED_REGIONS} regions at a time, in the order you picked them. Pick
              the ones that matter most first.
            </p>
          ) : null}
        </div>
      ) : null}

      <StepFooter onBack={onBack} />
    </form>
  );
}
