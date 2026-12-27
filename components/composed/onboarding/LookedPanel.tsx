import { Ic } from "@/components/ui/kit";
import type { Looked } from "@/lib/onboarding/summary";

import type { LookupState } from "./StepFound";

/** Step 1's panel: each place that returned something about the person, and what. */
export function LookedPanel({ looked, lookup }: { looked: Looked[]; lookup: LookupState }) {
  const empty =
    lookup === "loading"
      ? "Looking at public pages that match your email."
      : lookup === "down"
        ? "The lookup did not finish. You can try it again."
        : "Nothing public turned up for your email.";
  return (
    <div>
      <h2 className="text-sm font-sans-semibold text-ink">Where we looked</h2>
      {looked.length ? (
        <ul className="mt-3 grid gap-3">
          {looked.map((item) => (
            <li key={item.label} className="flex gap-2">
              <span className="mt-0.5 text-success">
                <Ic n="check" size="xs" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-sans-semibold text-ink">{item.label}</span>
                <span className="block text-xs text-ink-muted">{item.found}</span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-ink-muted">{empty}</p>
      )}
      <p className="mt-5 text-xs text-ink-muted">
        Public pages and what you add. We never guess age, gender, religion, health or family.
      </p>
    </div>
  );
}
