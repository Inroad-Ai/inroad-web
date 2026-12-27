import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Notice } from "@/components/ui/Notice";
import { wordCount } from "@/lib/data/writing-rules";

export interface Letter {
  name: string;
  role?: string;
  subject?: string | null;
  body: string;
}

/** A message as a letter, with its length. */
export function WritingLetter({
  letter,
  tried,
  busy,
  error,
  onTry,
}: {
  letter: Letter | null;
  /** True when this one was written just now with the rules on screen. */
  tried: boolean;
  busy: boolean;
  error: string | null;
  /** Missing while the API cannot write a preview. */
  onTry: (() => void) | null;
}) {
  const words = letter ? wordCount(letter.body) : 0;
  const title = !letter
    ? "Your message"
    : tried
      ? `The message to ${letter.name}, with these rules`
      : `Your latest message, to ${letter.name}`;
  return (
    <section className="grid min-w-0 gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="min-w-0 font-sans-semibold text-ink">{title}</h2>
        {letter ? (
          <Badge tone="success">
            {words} {words === 1 ? "word" : "words"}
          </Badge>
        ) : null}
      </div>
      {letter ? (
        <article className="rounded-card border border-line bg-surface text-sm shadow-card">
          <dl>
            <div className="grid grid-cols-label-value gap-2 border-b border-line px-4 py-3">
              <dt className="text-ink-muted">To</dt>
              <dd className="min-w-0 break-words">
                <span className="font-sans-semibold text-ink">{letter.name}</span>{" "}
                <span className="text-ink-muted">{letter.role}</span>
              </dd>
            </div>
            {letter.subject ? (
              <div className="grid grid-cols-label-value gap-2 border-b border-line px-4 py-3">
                <dt className="text-ink-muted">Subject</dt>
                <dd className="min-w-0 break-words font-sans-semibold text-ink">
                  {letter.subject}
                </dd>
              </div>
            ) : null}
          </dl>
          <p className="whitespace-pre-line break-words px-4 py-4 text-ink">{letter.body}</p>
        </article>
      ) : (
        <p className="rounded-card border border-dashed border-line-strong px-4 py-8 text-center text-sm text-ink-muted">
          Your first message shows here when it is written.
        </p>
      )}
      {onTry ? (
        <div>
          <Button
            size="sm"
            variant="quiet"
            className="border-solid max-sm:h-11"
            loading={busy}
            onClick={onTry}
          >
            Show it with these rules
          </Button>
        </div>
      ) : null}
      {error ? <Notice boxed>{error}</Notice> : null}
      <p className="text-sm text-ink-muted">New rules apply from the next message.</p>
    </section>
  );
}
