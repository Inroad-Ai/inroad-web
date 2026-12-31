"use client";

import { useState } from "react";

import { Chip, ChipRemove } from "@/components/ui/Chip";
import { Combobox } from "@/components/ui/Combobox";

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Several short answers picked from a list of ideas or typed by hand, each shown as a
 * chip that can be taken away. */
export function PickList({
  id,
  values,
  options,
  max,
  invalid = false,
  onChange,
}: {
  id: string;
  values: string[];
  options: readonly string[];
  max: number;
  invalid?: boolean;
  onChange: (next: string[]) => void;
}) {
  const [typed, setTyped] = useState("");
  const full = values.length >= max;
  const add = (value: string) => {
    if (full || !value.trim() || values.some((each) => same(each, value))) return;
    onChange([...values, value.trim()]);
  };

  return (
    <div className="grid grid-cols-1 gap-3">
      {!full ? (
        <Combobox
          id={id}
          value={typed}
          options={options.filter((option) => !values.some((each) => same(each, option)))}
          invalid={invalid}
          placeholder={values.length ? "Add another" : "Pick an idea or type your own"}
          onChange={setTyped}
          onPick={add}
        />
      ) : null}
      {values.length ? (
        <ul className="flex flex-wrap items-center gap-2">
          {values.map((value) => (
            <li key={value} className="inline-flex max-w-full items-center gap-0.5">
              <Chip selected>
                <span className="truncate">{value}</span>
              </Chip>
              <ChipRemove
                label={`Remove ${value}`}
                onClick={() => onChange(values.filter((each) => each !== value))}
              />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
