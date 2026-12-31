"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { changeSound } from "@/lib/data/founder-writing";
import { MAX_WISH } from "@/lib/data/conversations";

type Wish = { sound: "shorter" | "warmer" } | { instruction: string };

const SOUNDS = [
  { id: "shorter", label: "Shorter" },
  { id: "warmer", label: "Warmer" },
] as const;

const CHIP =
  "min-h-11 rounded-sm border border-solid border-line bg-surface px-3 text-sm text-ink hover:bg-surface-raised disabled:opacity-60 aria-pressed:border-accent-line aria-pressed:bg-accent-subtle aria-pressed:text-accent-hover sm:min-h-9";

/** Rewrites the email on screen. The founder keeps the new text or puts the old one back. */
export function SoundChange({
  goalId,
  personId,
  body,
  disabled,
  onChange,
  onKeep,
}: {
  goalId: string;
  personId: string;
  body: string;
  disabled: boolean;
  onChange: (body: string) => void;
  /** Saves the text on screen; false when saving failed. */
  onKeep: () => Promise<boolean>;
}) {
  const [before, setBefore] = useState<string | null>(null);
  const [words, setWords] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const locked = disabled || busy || !body.trim();

  async function change(wish: Wish) {
    setBusy(true);
    setError(null);
    try {
      const next = await changeSound(goalId, personId, { body, ...wish });
      setBefore((held) => held ?? body);
      onChange(next);
      setWords("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  function say(event: FormEvent) {
    event.preventDefault();
    if (words.trim() && !locked) void change({ instruction: words.trim() });
  }

  function undo() {
    if (before !== null) onChange(before);
    setBefore(null);
  }

  return (
    <section aria-labelledby="email-sound" aria-busy={busy} className="grid grid-cols-1 gap-2.5">
      <h2 id="email-sound" className="text-base font-sans-semibold text-ink">
        Change how it sounds
      </h2>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={before === null}
          disabled={busy || disabled}
          onClick={undo}
          className={CHIP}
        >
          As written
        </button>
        {SOUNDS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            disabled={locked}
            onClick={() => void change({ sound: id })}
            className={CHIP}
          >
            {label}
          </button>
        ))}
      </div>
      <form
        className="flex items-center gap-2 rounded-card border border-line-control bg-paper p-1.5 pl-3 focus-within:border-accent"
        onSubmit={say}
      >
        <label htmlFor="email-sound-words" className="sr-only">
          Say what to change
        </label>
        <input
          id="email-sound-words"
          maxLength={MAX_WISH}
          value={words}
          placeholder="Or say what to change"
          onChange={(event) => setWords(event.target.value)}
          className="h-9 min-w-0 flex-1 bg-transparent text-sm text-ink touch:h-11 touch:text-base"
        />
        <Button
          type="submit"
          variant="quiet"
          loading={busy}
          disabled={locked || !words.trim()}
          className="max-sm:h-11"
        >
          Change it
        </Button>
      </form>
      {before !== null ? (
        <div role="status" className="flex flex-wrap items-center gap-2 text-sm text-ink">
          <span>This is the new version.</span>
          <Button
            type="button"
            size="sm"
            className="max-sm:h-11"
            disabled={busy || disabled}
            onClick={async () => {
              if (await onKeep()) setBefore(null);
              else setError("It was not saved. Try again.");
            }}
          >
            Keep it
          </Button>
          <Button
            type="button"
            size="sm"
            variant="quiet"
            className="max-sm:h-11"
            disabled={busy || disabled}
            onClick={undo}
          >
            Undo
          </Button>
        </div>
      ) : null}
      {error ? <Notice boxed>{error}</Notice> : null}
    </section>
  );
}
