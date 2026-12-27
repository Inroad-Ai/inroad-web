"use client";

import { useState } from "react";

import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Textarea } from "@/components/ui/Textarea";
import { secondsToSay } from "@/lib/data/meet-introduction";

const TALL = "max-sm:h-11";

/** The one large card: the words, how long they take, and what to do with them.
 * With `preview` it shows a changed version waiting to be kept. */
export function IntroCard({
  userName,
  text,
  preview,
  edited,
  busy,
  onSave,
  onKeep,
  onBack,
  onCopy,
  onPractise,
}: {
  userName: string;
  text: string;
  preview: boolean;
  edited: boolean;
  busy: boolean;
  /** Resolves true when the words were saved. */
  onSave: (value: string) => Promise<boolean>;
  onKeep: () => void;
  onBack: () => void;
  onCopy: () => void;
  onPractise: () => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const editing = draft !== null;
  const seconds = secondsToSay(draft ?? text);

  return (
    <section
      aria-label="What you say"
      className="rounded-card border border-accent-line bg-gradient-to-br from-accent-subtle/60 to-surface to-65% p-6"
    >
      <div className="grid gap-4 sm:grid-cols-[auto_minmax(0,1fr)]">
        <Avatar name={userName} size="lg" />
        {editing ? (
          <Textarea
            aria-label="Your words"
            autoFocus
            className="min-h-40 text-base"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
        ) : (
          <p className="min-h-28 break-words text-xl font-sans-medium leading-relaxed text-ink">
            {text || "This length is not written yet. Choose Edit to write it yourself."}
          </p>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-accent-line/50 pt-4">
        {seconds ? (
          <span className="rounded-chip border border-line bg-surface-raised px-2.5 py-1 text-xs text-ink-muted">
            {seconds} {seconds === 1 ? "second" : "seconds"} to say
          </span>
        ) : null}
        {edited && !preview ? <span className="text-xs text-ink-muted">Your own words</span> : null}
        <div className="flex flex-wrap gap-2 sm:ml-auto">
          {editing ? (
            <>
              <Button
                type="button"
                className={TALL}
                loading={busy}
                disabled={!draft.trim() || draft.trim() === text}
                onClick={() =>
                  void onSave(draft.trim()).then((saved) => {
                    if (saved) setDraft(null);
                  })
                }
              >
                Save
              </Button>
              <Button
                type="button"
                variant="quiet"
                className={`border-solid ${TALL}`}
                onClick={() => setDraft(null)}
              >
                Cancel
              </Button>
            </>
          ) : preview ? (
            <>
              <Button type="button" className={TALL} loading={busy} onClick={onKeep}>
                Keep this
              </Button>
              <Button
                type="button"
                variant="quiet"
                className={`border-solid ${TALL}`}
                disabled={busy}
                onClick={onBack}
              >
                Go back
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                className={TALL}
                icon={<Ic n="mic" size="s" />}
                disabled={!text}
                onClick={onPractise}
              >
                Practise out loud
              </Button>
              <Button
                type="button"
                variant="quiet"
                className={`border-solid ${TALL}`}
                icon={<Ic n="copy" size="s" />}
                disabled={!text}
                onClick={onCopy}
              >
                Copy
              </Button>
              <Button
                type="button"
                variant="quiet"
                className={`border-solid ${TALL}`}
                icon={<Ic n="pen" size="s" />}
                disabled={busy}
                onClick={() => setDraft(text)}
              >
                Edit
              </Button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
