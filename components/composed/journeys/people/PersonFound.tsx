import { ResultCard } from "@/components/composed/live-search/ResultCard";
import { Avatar } from "@/components/ui/Avatar";
import type { BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { TextLink } from "@/components/ui/TextLink";
import type { FoundPerson } from "@/lib/data/meet-found";
import { FIT_BAND_LABEL, hostOf, type FitBand } from "@/lib/data/meet-people-view";

import { PersonLink, type OpenPerson } from "./HomePerson";

const TONE: Record<FitBand, BadgeTone> = { strong: "success", good: "teal", possible: "neutral" };

/** Someone a search found, in the card every pipeline uses. They open once they are saved. */
export function PersonFound({ person, onOpen }: { person: FoundPerson; onOpen: OpenPerson }) {
  const { id, band } = person;
  return (
    <ResultCard
      lead={<Avatar name={person.name} size="md" />}
      title={
        id ? (
          <PersonLink id={id} onOpen={onOpen} className="underline-offset-4 hover:underline">
            {person.name}
          </PersonLink>
        ) : (
          person.name
        )
      }
      sub={person.line}
      badge={band ? { label: FIT_BAND_LABEL[band], tone: TONE[band] } : null}
      checking={person.checking}
      line={person.why}
      reason={person.reason}
      note={
        person.source ? (
          <>
            From{" "}
            <TextLink href={person.source} external>
              {hostOf(person.source)}
            </TextLink>
          </>
        ) : null
      }
      action={
        id ? (
          <Button size="sm" variant="quiet" onClick={() => onOpen(id)}>
            Open person
          </Button>
        ) : null
      }
    />
  );
}
