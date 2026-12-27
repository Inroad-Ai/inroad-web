import { Ic } from "@/components/ui/kit";
import type { Writing } from "@/lib/api-client/meet-choosing-pending";

/** Sentences she took out or replaced in messages she edited. */
export function WritingLearned({ learned }: { learned: NonNullable<Writing["learned"]> }) {
  if (!learned.length) return null;
  return (
    <section className="rounded-card border border-line p-4">
      <h2 className="font-sans-semibold text-ink">What your changes taught us</h2>
      <ul className="mt-2 divide-y divide-line">
        {learned.map((change, i) => (
          <li key={i} className="py-3 text-sm">
            {change.before ? (
              <p className="break-words text-ink-muted line-through">
                <span className="sr-only">Before: </span>
                {change.before}
              </p>
            ) : null}
            {change.after ? (
              <p className="mt-1 flex gap-2 break-words font-sans-semibold text-ink">
                <span className="text-success">
                  <Ic n="check" size="s" />
                </span>
                <span className="min-w-0">{change.after}</span>
              </p>
            ) : null}
            {change.times ? (
              <p className="mt-1 text-ink-muted">
                You {change.after ? "changed this" : "cut this"}{" "}
                {change.times === 1 ? "once" : `${change.times} times`}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
