import { Card } from "@/components/ui/Card";
import { Ic } from "@/components/ui/kit";
import { dateOf, timeOf, type HistoryGroup } from "@/lib/founder/history";

import { EventDetails } from "./EventDetails";

/** On a phone the details open under the row, where the tap was. Beside the list elsewhere. */
export function HistoryRows({
  group,
  chosen,
  inline,
  onPick,
}: {
  group: HistoryGroup;
  chosen: string | null;
  inline: boolean;
  onPick: (id: string) => void;
}) {
  return (
    <section aria-label={group.title}>
      <h2 className="mb-2 text-sm font-sans-semibold text-ink">{group.title}</h2>
      <Card padding="sm">
        <ul>
          {group.events.map((event) => (
            <li key={event.id}>
              <button
                type="button"
                aria-pressed={chosen === event.id}
                onClick={() => onPick(event.id)}
                className={`flex min-h-11 w-full items-center gap-3 rounded-md px-2 py-2 text-left text-sm ${
                  chosen === event.id ? "bg-accent-subtle" : "hover:bg-surface-raised"
                }`}
              >
                <span className="w-12 shrink-0 text-ink-muted">
                  {group.title === "Before" ? dateOf(event.at) : timeOf(event.at)}
                </span>
                <span className="shrink-0 text-accent">
                  <Ic n={event.actor === "you" ? "user" : "zap"} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-sans-semibold text-ink">{event.title}</span>
                  {event.detail ? (
                    <span className="block text-ink-muted">{event.detail}</span>
                  ) : null}
                </span>
                <span className="shrink-0 text-ink-muted max-sm:sr-only">{event.by}</span>
              </button>
              {inline && chosen === event.id ? (
                <div role="status" className="px-2 pb-3 pt-2">
                  <EventDetails event={event} />
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      </Card>
    </section>
  );
}
