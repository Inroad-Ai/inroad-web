import type { WritingTone } from "@/lib/api-client/meet-choosing-pending";
import { TONES } from "@/lib/data/writing-rules";

export function ToneChoice({
  tone,
  learnedFrom,
  busy,
  onChange,
}: {
  tone: WritingTone;
  learnedFrom: number;
  busy: boolean;
  onChange: (tone: WritingTone) => void;
}) {
  return (
    <section className="rounded-card border border-line p-4">
      <h2 className="font-sans-semibold text-ink">How it sounds</h2>
      <div role="group" aria-label="How it sounds" className="mt-3 flex flex-wrap gap-2">
        {TONES.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={tone === id}
            disabled={busy}
            onClick={() => onChange(id)}
            className="min-h-11 rounded-md border border-solid border-line px-3.5 text-center text-sm text-ink hover:bg-surface-raised aria-pressed:border-accent-line aria-pressed:bg-accent-subtle aria-pressed:text-accent-hover sm:min-h-9"
          >
            {label}
          </button>
        ))}
      </div>
      {tone === "like_me" && learnedFrom ? (
        <p className="mt-2 text-sm text-ink-muted">
          Like me: learnt from {learnedFrom} {learnedFrom === 1 ? "message" : "messages"} you
          changed.
        </p>
      ) : null}
    </section>
  );
}
