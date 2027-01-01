import type { FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { MAX_MESSAGE, MAX_WISH } from "@/lib/data/conversations";

/** Where the founder pastes what the customer wrote. */
export function FounderReplyPaste({
  name,
  theirs,
  wish,
  busy,
  onTheirs,
  onWish,
  onSubmit,
}: {
  name: string;
  theirs: string;
  wish: string;
  busy: boolean;
  onTheirs: (value: string) => void;
  onWish: (value: string) => void;
  onSubmit: (event: FormEvent) => void;
}) {
  return (
    <form
      className="grid gap-3 rounded-card border border-line-strong bg-paper px-4 py-4 shadow-pop"
      onSubmit={onSubmit}
    >
      <p className="text-sm text-ink-muted">
        IntroLee can see that someone answered, not what they wrote. Paste their words here and we
        write your reply. You read it before anything is sent.
      </p>
      <Field label={`What ${name} wrote`} htmlFor="founder-their-message">
        <Textarea
          id="founder-their-message"
          maxLength={MAX_MESSAGE}
          value={theirs}
          onChange={(event) => onTheirs(event.target.value)}
        />
      </Field>
      <Field label="What you want to say (optional)" htmlFor="founder-reply-wish">
        <Input
          id="founder-reply-wish"
          maxLength={MAX_WISH}
          value={wish}
          onChange={(event) => onWish(event.target.value)}
        />
      </Field>
      <div>
        <Button type="submit" loading={busy} disabled={!theirs.trim()} className="max-sm:h-11">
          Write my answer
        </Button>
      </div>
    </form>
  );
}
