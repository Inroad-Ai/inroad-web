"use client";

import { useId, useState, type KeyboardEvent } from "react";

import { Button } from "@/components/ui/Button";
import { ChipRemove } from "@/components/ui/Chip";
import { Select } from "@/components/ui/Select";
import { CONTROL_WRAPPER_CLASSES } from "@/components/ui/control-styles";
import {
  COUNTRY_CHOICES,
  placeFromText,
  placeKey,
  placeKind,
  searchPlaces,
  type AddResult,
  type Place,
  type PlaceOffer,
} from "@/lib/onboarding/places";

import { SuggestionRow } from "./SuggestionRow";

/** Countries, cities and regions as chips, with a typeahead. Anything typed can be added.
 * Offers under it come with their source and are never picked for the person. */
export function PlaceBox({
  id,
  describedBy,
  places,
  offers = [],
  rule,
  onChange,
}: {
  id: string;
  describedBy?: string;
  places: Place[];
  offers?: PlaceOffer[];
  /** Whether a place may be added, and the list after it. */
  rule: (current: Place[], place: Place) => AddResult;
  onChange: (places: Place[]) => void;
}) {
  const listId = useId();
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [error, setError] = useState<string | null>(null);
  const [cityOf, setCityOf] = useState<string | null>(null);
  const [country, setCountry] = useState("");

  const typed = text.trim();
  const hits = searchPlaces(typed);
  const exact = hits.some((p) => p.name.toLowerCase() === typed.toLowerCase());
  const own = typed && !exact ? placeFromText(typed) : null;
  const options: { place: Place; note: string }[] = [
    ...hits.map((place) => ({
      place,
      note: placeKind(place),
    })),
    ...(own ? [{ place: own, note: "your own entry" }] : []),
  ];
  const visible = open && options.length > 0;
  const taken = new Set(places.map(placeKey));

  function add(place: Place) {
    const result = rule(places, place);
    if ("needsCountry" in result) {
      setCityOf(place.name);
      setError(null);
    } else if ("error" in result) {
      setError(result.error);
    } else {
      setError(null);
      setCityOf(null);
      onChange(result.places);
    }
    setText("");
    setOpen(false);
    setActive(-1);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((index) => Math.min(index + 1, options.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      if (!typed) return;
      event.preventDefault();
      const option = options[active >= 0 ? active : 0];
      if (option) add(option.place);
    } else if (event.key === "Escape" && visible) {
      event.stopPropagation();
      setOpen(false);
    } else if (event.key === "Backspace" && !text && places.length) {
      onChange(places.slice(0, -1));
    }
  }

  return (
    <div>
      <div className="relative">
        <div className={`${CONTROL_WRAPPER_CLASSES} flex min-h-11 flex-wrap items-center gap-1.5`}>
          {places.map((place) => (
            <span
              key={placeKey(place)}
              className="inline-flex h-9 max-w-full items-center gap-1.5 rounded-sm bg-accent-subtle pl-2.5 pr-1 text-sm font-sans-semibold text-accent-hover"
            >
              <span className="truncate">{place.name}</span>
              <span className="text-2xs font-sans-medium text-ink-muted">{placeKind(place)}</span>
              <ChipRemove
                label={`Remove ${place.name}`}
                onClick={() => {
                  setError(null);
                  onChange(places.filter((p) => placeKey(p) !== placeKey(place)));
                }}
              />
            </span>
          ))}
          <input
            id={id}
            type="text"
            role="combobox"
            autoComplete="off"
            aria-expanded={visible}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-describedby={describedBy}
            aria-activedescendant={visible && active >= 0 ? `${listId}-${active}` : undefined}
            placeholder={places.length ? "Add another" : "Type a country or city"}
            className="h-9 min-w-32 flex-1 bg-transparent px-1 text-sm text-ink placeholder:text-ink-faint focus:outline-none max-sm:text-base"
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setOpen(true);
              setActive(-1);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            onKeyDown={onKeyDown}
          />
        </div>
        {visible ? (
          <ul
            id={listId}
            role="listbox"
            className="absolute left-0 right-0 top-full z-30 mt-1 max-h-64 overflow-auto rounded-nest border border-line bg-surface p-1 shadow-pop"
          >
            {options.map((option, index) => (
              <li
                key={`${placeKey(option.place)}-${option.note}`}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === active}
                aria-disabled={taken.has(placeKey(option.place)) || undefined}
                className={`flex min-h-9 cursor-pointer items-center justify-between gap-3 rounded-sm px-3 py-2 text-sm text-ink ${
                  index === active ? "bg-ink/10" : "hover:bg-ink/5"
                }`}
                // mousedown, not click: the input's blur would close the list before a click lands.
                onMouseDown={(event) => {
                  event.preventDefault();
                  add(option.place);
                }}
              >
                <span className="min-w-0 truncate">{option.place.name}</span>
                <span className="shrink-0 text-xs text-ink-muted">{option.note}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {cityOf ? (
        <div className="mt-2 grid gap-2 rounded-nest bg-surface-raised p-3">
          <label htmlFor={`${id}-country`} className="text-sm text-ink">
            Which country is {cityOf} in?
          </label>
          <div className="flex flex-wrap gap-2">
            <Select
              id={`${id}-country`}
              className="min-w-0 flex-1"
              value={country}
              onChange={(event) => setCountry(event.target.value)}
            >
              <option value="" disabled>
                Pick a country
              </option>
              {COUNTRY_CHOICES.map((choice) => (
                <option key={choice.code} value={choice.code}>
                  {choice.name}
                </option>
              ))}
            </Select>
            <Button
              size="lg"
              disabled={!country}
              onClick={() => {
                add({ kind: "city", name: cityOf, country });
                setCountry("");
              }}
            >
              Add {cityOf}
            </Button>
            <Button variant="ghost" size="lg" onClick={() => setCityOf(null)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : null}

      <SuggestionRow
        items={offers
          .filter((offer) => !taken.has(placeKey(offer.place)))
          .map((offer) => ({ text: offer.place.name, reason: offer.source }))}
        onPick={(name) => {
          const offer = offers.find((o) => o.place.name === name);
          if (offer) add(offer.place);
        }}
      />

      {error ? (
        <p className="mt-2 text-xs font-sans-semibold text-error" aria-live="polite">
          {error}
        </p>
      ) : places.length === 0 ? (
        <p className="mt-2 text-xs text-ink-muted">Nothing picked means we search anywhere.</p>
      ) : null}
    </div>
  );
}
