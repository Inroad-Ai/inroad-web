import { Avatar } from "@/components/ui/Avatar";
import type { ChoosingPreview } from "@/lib/api-client/meet-people";
import { moveWords } from "@/lib/data/choosing";

const SHOWN = 5;

/** The top of her list, in the order the new rules would give it. Nothing is saved yet. */
export function WhatChanges({ preview, changed }: { preview: ChoosingPreview; changed: boolean }) {
  const people = [...(preview.people ?? [])].sort((a, b) => a.after - b.after).slice(0, SHOWN);
  const out = preview.left_out ?? [];
  return (
    <section className="rounded-card border border-accent-line p-4">
      <h2 className="font-sans-semibold text-ink">What changes</h2>
      <p className="mt-1 text-sm text-ink-muted" role="status">
        {changed
          ? "With your new settings. Nothing is saved yet."
          : "Move a slider. The order changes right here."}
      </p>
      {people.length ? (
        <ol className="mt-3 grid grid-cols-1 gap-1">
          {people.map((person) => (
            <li key={person.person_id} className="flex min-h-11 items-center gap-3 text-sm">
              <span className="w-4 shrink-0 text-ink-muted">{person.after}</span>
              <Avatar name={person.name} size="sm" />
              <span className="min-w-0 flex-1 truncate font-sans-semibold text-ink">
                {person.name}
              </span>
              {person.rank != null ? (
                <span
                  aria-hidden
                  // Hidden where the two columns are narrow, so the name can be read.
                  className="h-1.5 w-28 shrink-0 overflow-hidden rounded-full bg-surface-raised max-sm:hidden lg:max-xl:hidden"
                >
                  <span
                    className="block h-full rounded-full bg-accent"
                    style={{ width: `${Math.min(100, Math.max(0, person.rank))}%` }}
                  />
                </span>
              ) : null}
              <span className="w-16 shrink-0 text-right text-ink-muted">
                {moveWords(person.before, person.after)}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-sm text-ink-muted">Nobody would be on your list.</p>
      )}
      {out.length ? (
        <p className="mt-3 border-t border-line pt-3 text-sm text-ink-muted">
          Left out: {out.map((person) => person.name).join(", ")}
        </p>
      ) : null}
    </section>
  );
}
