import { dateOf, timeOf } from "@/lib/founder/history";
import type { HistoryEvent } from "@/lib/founder/reports-api";

/** Who did it and when, and each step of it. */
export function EventDetails({ event }: { event: HistoryEvent }) {
  return (
    <>
      <p className="text-sm text-ink-muted">
        {event.by}, {dateOf(event.at)} {timeOf(event.at)}
      </p>
      {event.steps?.length ? (
        <ol className="mt-3 grid gap-3 border-l-2 border-accent-line pl-4 text-sm">
          {event.steps.map((step) => (
            <li key={step.label}>
              <p className="font-sans-semibold text-ink">{step.label}</p>
              <p className="text-ink-muted">{step.detail}</p>
            </li>
          ))}
        </ol>
      ) : event.detail ? (
        <p className="mt-3 text-sm text-ink">{event.detail}</p>
      ) : null}
    </>
  );
}
