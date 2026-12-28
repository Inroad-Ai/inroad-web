"use client";

import { allCountries } from "country-region-data";

import { CloseIcon } from "@/components/ui/Icons";
import { Select } from "@/components/ui/Select";

const COUNTRIES = [...allCountries]
  .map(([name, code]) => ({ name, code }))
  .sort((left, right) => left.name.localeCompare(right.name));
const NAMES = new Map<string, string>(COUNTRIES.map(({ name, code }) => [code, name]));

export const countryName = (code: string): string => NAMES.get(code) ?? code;

export function CountryPicker({
  id,
  selected,
  onChange,
}: {
  id: string;
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  return (
    <div>
      <Select
        id={id}
        className="w-full"
        value=""
        onChange={(event) => onChange([...selected, event.target.value])}
      >
        <option value="" disabled>
          Add a country
        </option>
        {COUNTRIES.filter(({ code }) => !selected.includes(code)).map(({ name, code }) => (
          <option key={code} value={code}>
            {name}
          </option>
        ))}
      </Select>
      {selected.length > 0 ? (
        <ul className="mt-2 flex flex-wrap gap-2">
          {selected.map((code) => (
            <li
              key={code}
              className="inline-flex h-7 touch:h-9 touch:text-sm items-center gap-1 rounded-sm bg-ink/10 pl-2.5 pr-1 text-xs font-sans-semibold text-ink"
            >
              {NAMES.get(code) ?? code}
              <button
                type="button"
                aria-label={`Remove ${NAMES.get(code) ?? code}`}
                className="relative grid h-5 w-5 touch:after:absolute touch:after:-inset-3 touch:after:content-[''] place-items-center rounded-full text-ink-muted hover:bg-ink/10 hover:text-ink"
                onClick={() => onChange(selected.filter((each) => each !== code))}
              >
                <CloseIcon />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
