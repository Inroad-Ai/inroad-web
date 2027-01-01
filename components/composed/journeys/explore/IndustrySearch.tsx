"use client";

import { useState } from "react";

import { FilterChip } from "@/components/composed/journeys/company/parts";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Ic } from "@/components/ui/kit";

export interface SearchAsk {
  words: string;
  location?: string;
}

/** Two steps, like a short conversation: which industry, then where. */
export function IndustrySearch({
  places,
  onSearch,
}: {
  /** Areas this person searched before, offered as one-click answers. */
  places: string[];
  onSearch: (ask: SearchAsk) => void;
}) {
  const [words, setWords] = useState("");
  const [asked, setAsked] = useState<string | null>(null);
  const [place, setPlace] = useState("");
  const [error, setError] = useState<string | null>(null);

  const finish = (location?: string) => {
    if (!asked) return;
    onSearch({ words: asked, location: location?.trim() || undefined });
    setAsked(null);
    setWords("");
    setPlace("");
  };

  if (asked === null) {
    return (
      <form
        className="rounded-card border border-line bg-surface p-5 shadow-sm"
        onSubmit={(e) => {
          e.preventDefault();
          const typed = words.trim();
          if (typed.length < 2) {
            setError("Type an industry first.");
            return;
          }
          setError(null);
          setAsked(typed);
        }}
      >
        <label htmlFor="explore-industry" className="text-sm font-sans-semibold text-ink">
          Which industry do you want to explore?
        </label>
        <div className="mt-3 flex flex-wrap gap-2">
          <Input
            id="explore-industry"
            // Only after Change: the box is empty when the page opens.
            autoFocus={words !== ""}
            className="min-w-0 flex-1"
            value={words}
            maxLength={80}
            autoComplete="off"
            onChange={(e) => {
              setWords(e.target.value);
              setError(null);
            }}
            placeholder="Type any industry"
          />
          <Button type="submit" icon={<Ic n="arrow" size="s" />} iconPosition="end">
            Next
          </Button>
        </div>
        {error ? (
          <p className="mt-2 text-xs text-error" role="alert">
            {error}
          </p>
        ) : null}
      </form>
    );
  }

  return (
    <form
      className="rounded-card border border-line bg-surface p-5 shadow-sm"
      onSubmit={(e) => {
        e.preventDefault();
        finish(place);
      }}
    >
      <p className="text-xs text-ink-muted">
        Industry: <span className="font-sans-semibold text-ink">{asked}</span>{" "}
        <button
          type="button"
          className="ml-1 underline underline-offset-4 hover:text-ink"
          onClick={() => {
            setWords(asked);
            setAsked(null);
          }}
        >
          Change
        </button>
      </p>
      <label htmlFor="explore-place" className="mt-2 block text-sm font-sans-semibold text-ink">
        Where should IntroLee look?
      </label>
      <p className="mt-1 text-xs text-ink-muted">
        Pick a country or region to find companies based there, or search everywhere.
      </p>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Quick answers">
        <FilterChip active={false} onClick={() => finish()}>
          Anywhere
        </FilterChip>
        {places.map((p) => (
          <FilterChip key={p} active={false} onClick={() => finish(p)}>
            {p}
          </FilterChip>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Input
          id="explore-place"
          autoFocus
          className="min-w-0 flex-1"
          value={place}
          maxLength={40}
          autoComplete="off"
          onChange={(e) => setPlace(e.target.value)}
          placeholder="Pakistan, UAE, Germany…"
        />
        <Button type="submit" icon={<Ic n="search" size="s" />}>
          Find companies
        </Button>
      </div>
    </form>
  );
}
