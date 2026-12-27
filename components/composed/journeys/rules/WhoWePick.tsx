import type { Weights } from "@/lib/api-client/meet-people";
import { WEIGHT_FIELDS, sameWeights, weightWords } from "@/lib/data/choosing";

/** One line for each thing that counts: its name, a slider and a word. */
export function WhoWePick({
  weights,
  defaults,
  onChange,
}: {
  weights: Weights;
  defaults: Weights;
  onChange: (next: Weights) => void;
}) {
  return (
    <section className="rounded-card border border-line p-4">
      <div className="flex min-h-8 items-center justify-between gap-3">
        <h2 className="font-sans-semibold text-ink">Who we pick</h2>
        {sameWeights(weights, defaults) ? null : (
          <button
            type="button"
            onClick={() => onChange(defaults)}
            className="min-h-11 text-sm text-accent hover:underline sm:min-h-8"
          >
            Reset the sliders
          </button>
        )}
      </div>
      <div className="mt-1 divide-y divide-line">
        {WEIGHT_FIELDS.map(({ key, label }) => (
          <div
            key={key}
            className="grid grid-cols-weight items-center gap-x-4 py-2.5 max-sm:grid-cols-weight-phone"
          >
            <label htmlFor={`weight-${key}`} className="text-sm text-ink">
              {label}
            </label>
            <input
              id={`weight-${key}`}
              type="range"
              min={0}
              max={100}
              step={5}
              value={weights[key]}
              aria-valuetext={weightWords(weights[key])}
              className="h-11 w-full accent-accent max-sm:order-last max-sm:col-span-2 sm:h-6"
              onChange={(event) => onChange({ ...weights, [key]: Number(event.target.value) })}
            />
            <span className="text-sm text-accent-hover max-sm:text-right">
              {weightWords(weights[key])}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
