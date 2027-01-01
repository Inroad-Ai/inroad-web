"use client";

import { useState } from "react";

import { ResultCard } from "@/components/composed/live-search/ResultCard";
import {
  Arriving,
  FULL_CARDS,
  ResultSection,
} from "@/components/composed/live-search/ResultSection";
import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import type { EarlyCompany } from "@/lib/data/explore-preview";
import { hostOf } from "@/lib/data/meet-people-view";
import { nextPlaces, NO_PLACES } from "@/lib/explore/early-places";

/** New companies keep coming while their sites are read, one card at a time. */
export function EarlyCompanies({ companies, title }: { companies: EarlyCompany[]; title: string }) {
  const [places, setPlaces] = useState(NO_PLACES);
  const [read, setRead] = useState("");
  // Each answer moves the cards on once, however often the page is drawn.
  const answer = JSON.stringify(companies);
  if (answer !== read) {
    setRead(answer);
    setPlaces(nextPlaces(places, companies, FULL_CARDS));
  }
  return (
    <ResultSection id="companies" title={title} sub="In the order we find them.">
      <Arriving places={FULL_CARDS}>
        {places.cards.map((company) => (
          <ResultCard
            key={company.key}
            lead={<CompanyLogo logoUrl={null} seed={company.name} size="md" />}
            title={company.name}
            sub={company.part}
            checking={!company.checked}
            line={company.line}
            note={`From ${hostOf(company.site)}`}
            action={
              <Button
                href={company.site}
                size="sm"
                variant="quiet"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open their website
              </Button>
            }
          />
        ))}
      </Arriving>
    </ResultSection>
  );
}
