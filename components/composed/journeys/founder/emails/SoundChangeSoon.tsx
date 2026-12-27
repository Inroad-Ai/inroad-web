import { SoonTag } from "../SoonTag";

const SOUNDS = ["Shorter", "Warmer", "Say what to change"];

export function SoundChangeSoon() {
  return (
    <section aria-labelledby="email-sound" className="grid gap-2.5">
      <h2
        id="email-sound"
        className="flex items-center gap-2 text-base font-sans-semibold text-ink"
      >
        Change how it sounds <SoonTag />
      </h2>
      <div className="flex flex-wrap gap-2">
        {SOUNDS.map((label) => (
          <button
            key={label}
            type="button"
            disabled
            className="min-h-9 rounded-sm border border-solid border-line bg-surface px-3 text-sm text-ink-muted"
          >
            {label}
          </button>
        ))}
      </div>
    </section>
  );
}
