import { Ic } from "@/components/ui/kit";
import { Spinner } from "@/components/ui/Spinner";
import { StatusDot } from "@/components/ui/StatusDot";
import type { LookedLine } from "@/lib/onboarding/live";

import type { LookupState } from "./StepFound";

function Mark({ state }: { state: LookedLine["state"] }) {
  if (state === "reading") return <Spinner label="Reading" />;
  if (state === "found") {
    return (
      <span className="text-success motion-safe:animate-arrive">
        <Ic n="check" size="xs" />
      </span>
    );
  }
  return <StatusDot state="idle" />;
}

/** Step 1's panel: each place we read about the person, and what it gave. While the lookup
 * runs, a source being read shows a spinner, then a tick. */
export function LookedPanel({ lines, lookup }: { lines: LookedLine[]; lookup: LookupState }) {
  const empty =
    lookup === "loading"
      ? "Looking at public pages that match your email."
      : lookup === "down"
        ? "The lookup did not finish. You can try it again."
        : "Nothing public turned up for your email.";
  return (
    <div>
      <h2 className="text-sm font-sans-semibold text-ink">Where we looked</h2>
      {lines.length ? (
        <ul className="mt-3 grid gap-3">
          {lines.map((item) => (
            <li key={item.label} className="flex gap-2">
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
                <Mark key={item.state} state={item.state} />
              </span>
              <span className="min-w-0">
                <span
                  className={`block text-sm font-sans-semibold ${
                    item.state === "found" ? "text-ink" : "text-ink-muted"
                  }`}
                >
                  {item.label}
                </span>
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
