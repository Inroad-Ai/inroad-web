"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { CONTROL_WRAPPER_CLASSES } from "@/components/ui/control-styles";
import { Notice } from "@/components/ui/Notice";
import { isMissing, type MessageChange } from "@/lib/api-client/meet-knows-pending";
import { MAX_WISH } from "@/lib/data/conversations";
import { proposeMessage } from "@/lib/data/meet-knows";

const chip = (on: boolean) =>
  `min-h-9 rounded-sm border border-solid px-3 text-center text-sm transition duration-fast ease-standard disabled:opacity-50 max-sm:min-h-11 ${
    on
      ? "border-accent-line bg-accent-subtle text-accent-hover"
      : "border-line-strong bg-surface text-ink hover:border-accent-line"
  }`;

const SOUNDS = [
  { sound: "shorter", label: "Shorter" },
  { sound: "warmer", label: "Warmer" },
] as const;

/** Asks for another version of the message. She keeps it or goes back; nothing
 * is saved or sent here. */
export function MeetSoundChange({
  goalId,
  personId,
  onKeep,
}: {
  goalId: string;
  personId: string;
  onKeep: (text: string) => void;
}) {
  const [own, setOwn] = useState("");
  const [busy, setBusy] = useState(false);
  const [proposal, setProposal] = useState<{ key: string; text: string } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);
  if (missing) return null;

  async function ask(key: string, change: MessageChange) {
    setBusy(true);
    setFailed(null);
    try {
      setProposal({ key, text: await proposeMessage(goalId, personId, change) });
    } catch (error) {
      if (isMissing(error)) setMissing(true);
      else setFailed(error instanceof Error ? error.message : "Could not change it. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="message-sound" className="grid gap-2.5">
      <h2 id="message-sound" className="text-base font-sans-semibold text-ink">
        Change how it sounds
      </h2>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={!proposal}
          disabled={busy}
          onClick={() => setProposal(null)}
          className={chip(!proposal)}
        >
          As written
        </button>
        {SOUNDS.map(({ sound, label }) => (
          <button
            key={sound}
            type="button"
            aria-pressed={proposal?.key === sound}
            disabled={busy}
            onClick={() => void ask(sound, { sound })}
            className={chip(proposal?.key === sound)}
          >
            {label}
          </button>
        ))}
      </div>
      <form
        className={`flex items-center gap-2 !py-1 !pr-1 ${CONTROL_WRAPPER_CLASSES}`}
        onSubmit={(event) => {
          event.preventDefault();
          const instruction = own.trim();
          if (instruction && !busy) void ask("own", { instruction });
        }}
      >
        <label htmlFor="message-wish" className="sr-only">
          Say what to change
        </label>
        <input
          id="message-wish"
          maxLength={MAX_WISH}
          value={own}
          onChange={(event) => setOwn(event.target.value)}
          placeholder="Or say what to change"
          className="h-9 min-w-0 flex-1 bg-transparent outline-none"
        />
        <Button
          type="submit"
          variant="quiet"
          className="border-solid max-sm:h-11"
          loading={busy}
          disabled={busy || !own.trim()}
        >
          Change it
        </Button>
      </form>
      {failed ? <Notice tone="error">{failed}</Notice> : null}
      {proposal ? (
        <div role="status" className="rounded-card border border-accent-line bg-accent-subtle p-4">
          <p className="text-xs text-ink-muted">Another version. Nothing is changed yet.</p>
          <p className="mt-2 whitespace-pre-wrap break-words text-sm text-ink">{proposal.text}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              size="sm"
              onClick={() => {
                onKeep(proposal.text);
                setProposal(null);
              }}
            >
              Use this
            </Button>
            <Button
              size="sm"
              variant="quiet"
              className="border-solid"
              onClick={() => setProposal(null)}
            >
              Go back
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
