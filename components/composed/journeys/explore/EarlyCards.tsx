"use client";

import { useState, type ReactNode } from "react";

import { Arriving, Waiting } from "@/components/composed/journeys/founder/launch/BuildSection";
import { Avatar } from "@/components/ui/Avatar";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { ItemCard } from "@/components/ui/ItemCard";
import { TextLink } from "@/components/ui/TextLink";
import type { EarlyCompany, EarlyResults } from "@/lib/data/explore-preview";
import { nextPlaces, NO_PLACES } from "@/lib/explore/early-places";
import type { PartId } from "@/lib/explore/industry-steps";
import { counted } from "@/lib/explore/lists";
import { companyOf, dayOf } from "@/lib/explore/news";

import { KindBadge } from "./KindBadge";
import { OpenTitle } from "./OpenTitle";
import type { OnOpen } from "./ResultPanel";

/** As many as the finished page shows, so nothing moves when the industry opens. */
const SHOWN: Record<PartId, number> = {
  companies: 6,
  parts: 6,
  news: 4,
  people: 6,
  problems: 4,
  primer: 1,
  communities: 4,
};

/** What a part shows before its industry is open. Only people and stories open in the panel:
 * the rest has no more to show yet than its card does. */
const CARDS: Record<
  Exclude<PartId, "companies">,
  (found: EarlyResults, onOpen: OnOpen) => ReactNode[]
> = {
  parts: (found) =>
    found.parts.map((part) => (
      <ItemCard
        key={part.slug}
        title={part.name}
        sub={counted(part.companies, "company", "companies")}
      />
    )),
  news: (found, onOpen) =>
    found.news.map((move) => (
      <ItemCard
        key={move.id}
        lead={<Avatar name={companyOf(move)} size="sm" />}
        title={<OpenTitle onOpen={() => onOpen({ kind: "story", move })}>{move.text}</OpenTitle>}
        sub={dayOf(move.daysAgo)}
        corner={<KindBadge kind={move.kind} />}
      />
    )),
  people: (found, onOpen) =>
    found.people.map((person) => (
      <ItemCard
        key={person.id}
        lead={<Avatar name={person.name} size="md" />}
        title={
          <OpenTitle onOpen={() => onOpen({ kind: "person", person, early: true })}>
            {person.name}
          </OpenTitle>
        }
        sub={person.headline}
      />
    )),
  problems: (found) =>
    found.problems.map((problem) => (
      <ItemCard
        key={problem.slug}
        title={problem.title}
        sub={counted(problem.companyCount, "company", "companies")}
      >
        <p className="mt-2 line-clamp-3 text-ink">{problem.summary}</p>
      </ItemCard>
    )),
  primer: () => [],
  communities: (found) =>
    found.communities.map((community) => (
      <ItemCard
        key={community.id}
        title={
          community.url ? (
            <TextLink href={community.url} external>
              {community.name}
            </TextLink>
          ) : (
            community.name
          )
        }
      >
        <p className="mt-2 text-ink">{community.why.text}</p>
      </ItemCard>
    )),
};

/** New companies keep coming while their sites are read, one card at a time. */
function EarlyCompanies({ companies }: { companies: EarlyCompany[] }) {
  const [places, setPlaces] = useState(NO_PLACES);
  const [read, setRead] = useState("");
  // Each answer moves the cards on once, however often the page is drawn.
  const answer = JSON.stringify(companies);
  if (answer !== read) {
    setRead(answer);
    setPlaces(nextPlaces(places, companies, SHOWN.companies));
  }
  if (!places.cards.length) return <Waiting />;
  return (
    <Arriving>
      {places.cards.map((company) => (
        <ItemCard
          key={company.key}
          lead={<CompanyLogo logoUrl={null} seed={company.name} size="md" />}
          title={
            <TextLink href={company.site} external>
              {company.name}
            </TextLink>
          }
          sub={company.checked ? company.part : "Checking that it belongs here"}
        >
          {company.line ? <p className="mt-3 line-clamp-3 text-ink">{company.line}</p> : null}
        </ItemCard>
      ))}
    </Arriving>
  );
}

/** The cards of one part so far, each fading in as it comes, or its place while there are none. */
export function EarlyCards({
  id,
  found,
  onOpen,
}: {
  id: PartId;
  found?: EarlyResults;
  onOpen: OnOpen;
}) {
  if (id === "companies") return <EarlyCompanies companies={found?.companies ?? []} />;
  const cards = found ? CARDS[id](found, onOpen).slice(0, SHOWN[id]) : [];
  return cards.length ? <Arriving>{cards}</Arriving> : <Waiting />;
}
