import { Badge } from "@/components/ui/Badge";
import { TextLink } from "@/components/ui/TextLink";
import type { MeetPreviewPerson } from "@/lib/api-client/meet-people";
import { STILL_CHECKING, hostOf } from "@/lib/data/meet-people-view";

const line = (person: MeetPreviewPerson): string =>
  [person.title, person.org, person.place].filter(Boolean).join(" · ");

/** People a running search has named. No fit or email yet; the saved list
 * replaces these when the search ends. */
export function PreviewList({ people }: { people: MeetPreviewPerson[] }) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-md border border-line bg-surface">
      {people.map((person) => (
        <li key={person.name} className="flex items-start justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <p className="font-sans-semibold text-ink">{person.name}</p>
            {line(person) ? <p className="text-sm text-ink-muted">{line(person)}</p> : null}
            {person.source_url ? (
              <p className="mt-1 text-xs text-ink-muted">
                Named on{" "}
                <TextLink href={person.source_url} external>
                  {hostOf(person.source_url)}
                </TextLink>
              </p>
            ) : null}
          </div>
          <Badge tone="neutral">{STILL_CHECKING}</Badge>
        </li>
      ))}
    </ul>
  );
}
