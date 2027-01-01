import { Checking } from "@/components/composed/journeys/founder/live/CheckingRow";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { ItemCard } from "@/components/ui/ItemCard";
import { TextLink } from "@/components/ui/TextLink";
import { FIT_BAND_LABEL, fitBand, hostOf, type LivePerson } from "@/lib/data/meet-people-view";

import { PersonLink, type OpenPerson } from "./HomePerson";

/** Someone a running search has found: who they are, the reason to meet and the page that
 * names them. The name opens them once they are saved. */
export function LivePersonCard({ person, onOpen }: { person: LivePerson; onOpen: OpenPerson }) {
  const band = fitBand(person.fit);
  return (
    <ItemCard
      lead={<Avatar name={person.name} size="md" />}
      title={
        person.id ? (
          <PersonLink id={person.id} onOpen={onOpen} className="underline-offset-4 hover:underline">
            {person.name}
          </PersonLink>
        ) : (
          person.name
        )
      }
      sub={person.line}
      // Before the full check the score is a first guess, so it is not shown as a result.
      corner={
        band && person.checked ? (
          <Badge tone={band === "strong" ? "success" : "neutral"}>{FIT_BAND_LABEL[band]}</Badge>
        ) : null
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-ink-muted">
          {person.sourceUrl ? (
            <span className="min-w-0 break-words">
              Named on{" "}
              <TextLink href={person.sourceUrl} external>
                {hostOf(person.sourceUrl)}
              </TextLink>
            </span>
          ) : null}
          {person.openToTalk ? <span className="text-success">Open to talk</span> : null}
        </div>
      }
    >
      {person.shared ? <p className="mt-3 text-ink sm:line-clamp-3">{person.shared}</p> : null}
      {person.checked ? null : (
        <div className="mt-3">
          <Checking />
        </div>
      )}
    </ItemCard>
  );
}
