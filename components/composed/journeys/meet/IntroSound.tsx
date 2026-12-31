"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { CONTROL_WRAPPER_CLASSES } from "@/components/ui/control-styles";
import { MAX_WISH } from "@/lib/data/conversations";

const CHANGES = [
  { label: "Warmer", wish: "Make it sound warmer." },
  { label: "Less about work", wish: "Say less about work." },
  { label: "Say it simpler", wish: "Use simpler words." },
];

const chip = (on: boolean) =>
  `min-h-9 rounded-sm border border-solid px-3 text-center text-sm transition duration-fast ease-standard disabled:opacity-50 max-sm:min-h-11 ${
    on
      ? "border-accent-line bg-accent-subtle text-accent-hover"
      : "border-line-strong bg-surface text-ink hover:border-accent-line"
  }`;

/** Ready ways to change how it sounds, and her own words for a change. */
export function IntroSound({
  chosen,
  disabled,
  onChange,
  onAsWritten,
}: {
  /** The wish now on show, null when the saved words are. */
  chosen: string | null;
  disabled: boolean;
  onChange: (wish: string) => void;
  onAsWritten: () => void;
}) {
  const [own, setOwn] = useState("");
  return (
    <section aria-labelledby="intro-sound">
      <h2 id="intro-sound" className="text-base text-ink">
        Change how it sounds
      </h2>
      <div className="mt-2.5 flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={chosen === null}
          disabled={disabled}
          onClick={onAsWritten}
          className={chip(chosen === null)}
        >
          As written
        </button>
        {CHANGES.map(({ label, wish }) => (
          <button
            key={label}
            type="button"
            aria-pressed={chosen === wish}
            disabled={disabled}
            onClick={() => onChange(wish)}
            className={chip(chosen === wish)}
          >
            {label}
          </button>
        ))}
      </div>
      <form
        className={`mt-2.5 flex items-center gap-2 !py-1 !pr-1 ${CONTROL_WRAPPER_CLASSES}`}
        onSubmit={(event) => {
          event.preventDefault();
          if (own.trim() && !disabled) onChange(own.trim());
        }}
      >
        <label htmlFor="intro-wish" className="sr-only">
          Say what to change
        </label>
        <input
          id="intro-wish"
          maxLength={MAX_WISH}
          value={own}
          onChange={(event) => setOwn(event.target.value)}
          placeholder="Say what to change, for example: keep it shorter"
          className="h-9 w-full min-w-0 flex-1 bg-transparent outline-none"
        />
        <Button
          type="submit"
          variant="quiet"
          className="border-solid max-sm:h-11"
          disabled={disabled || !own.trim()}
        >
          Change it
        </Button>
      </form>
    </section>
  );
}
