"use client";

import { Chip } from "@/components/ui/Chip";
import { Ic } from "@/components/ui/kit";
import type { SiteNote } from "@/lib/founder/results";

/** How the site reads to a buyer, and the kinds of buyer. Tapping a kind hides it from the list. */
export function SiteAsBuyer({
  notes,
  buyers,
  hidden,
  onToggle,
}: {
  /** Null when no read of the website has finished. */
  notes: SiteNote[] | null;
  buyers: { id: string; name: string }[];
  hidden: ReadonlySet<string>;
  onToggle: (id: string) => void;
}) {
  if (!notes && !buyers.length) return null;
  return (
    <section
      className={`grid grid-cols-1 gap-6 rounded-card border border-line bg-surface p-5 shadow-sm ${notes && buyers.length ? "md:grid-cols-2" : ""}`}
    >
      {notes ? (
        <div>
          <h2 className="text-base font-sans-semibold text-ink">
            Your website, as a buyer sees it
          </h2>
          <ul className="mt-3 grid gap-2 text-sm text-ink">
            {notes.map((note) => (
              <li key={note.text} className="flex gap-2">
                <span className={`mt-0.5 ${note.ok ? "text-success" : "text-warning"}`}>
                  <Ic n={note.ok ? "check" : "info"} size="s" />
                </span>
                {note.text}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {buyers.length ? (
        <div>
          <h2 className="text-base font-sans-semibold text-ink">Who buys it</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {buyers.map((buyer) => {
              const shown = !hidden.has(buyer.id);
              return (
                <li key={buyer.id} className="max-w-full">
                  <Chip selected={shown} onClick={() => onToggle(buyer.id)}>
                    {shown ? (
                      <span className="mr-1.5 shrink-0">
                        <Ic n="check" size="xs" />
                      </span>
                    ) : null}
                    <span className="truncate">{buyer.name}</span>
                  </Chip>
                </li>
              );
            })}
          </ul>
          {buyers.length > 1 ? (
            <p className="mt-2 text-xs text-ink-muted">
              Tap one to hide it from the list below. Tap again to bring it back.
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
