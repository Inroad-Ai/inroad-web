import type { ScreenSummary } from "@/lib/onboarding/summary";

/** The side panel on question screens: one line, then what each answer changes. */
export function EffectsPanel({ summary }: { summary: ScreenSummary }) {
  return (
    <div>
      <h2 className="text-xs font-sans-semibold text-ink-muted">What your answers change</h2>
      <p className="mt-2 text-pretty rounded-card bg-surface p-3 text-base font-sans-semibold text-ink">
        {summary.line}
      </p>
      <ul className="mt-3 grid gap-2">
        {summary.effects.map((effect) => (
          <li key={effect.label} className="flex gap-2 px-2 py-1">
            <span
              aria-hidden="true"
              className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                effect.on ? "bg-accent" : "bg-line-strong"
              }`}
            />
            <span className="min-w-0">
              <span className="block text-xs font-sans-semibold text-ink-muted">
                {effect.label}
              </span>
              <span className="block break-words text-sm text-ink">{effect.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
