import type { FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { MAX_MESSAGE, MAX_WISH } from "@/lib/data/conversations";

/** Where she pastes what they wrote. */
export function ReplyPaste({
  name,
  theirs,
  wish,
  busy,
  again,
  onTheirs,
  onWish,
  onSubmit,
  onKeep,
}: {
  name: string;
  theirs: string;
  wish: string;
  busy: boolean;
  /** An answer is already written. */
  again: boolean;
  onTheirs: (value: string) => void;
  onWish: (value: string) => void;
  onSubmit: (event: FormEvent) => void;
  /** Saves their words without writing. Absent when the API cannot keep them. */
  onKeep?: () => void;
}) {
  return (
    <form
      className="grid gap-3 rounded-card border border-line-strong bg-paper px-4 py-3"
      onSubmit={onSubmit}
    >
      <p className="text-sm text-ink-muted">
        Inroad can see that someone answered, not what they wrote. Paste their words here.
      </p>
      <Field label={`What ${name} wrote`} htmlFor="their-message">
        <Textarea
          id="their-message"
          maxLength={MAX_MESSAGE}
          value={theirs}
          onChange={(event) => onTheirs(event.target.value)}
        />
      </Field>
      <Field label="What you want to say (optional)" htmlFor="reply-wish">
        <Input
          id="reply-wish"
          maxLength={MAX_WISH}
          value={wish}
          onChange={(event) => onWish(event.target.value)}
        />
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={busy} disabled={!theirs.trim()} className="max-sm:h-11">
          {again ? "Write it again" : "Write my answer"}
        </Button>
        {onKeep ? (
          <Button
            type="button"
            variant="quiet"
            className="border-solid max-sm:h-11"
            disabled={!theirs.trim() || busy}
            onClick={onKeep}
          >
            Save their words
          </Button>
        ) : null}
      </div>
    </form>
  );
}
