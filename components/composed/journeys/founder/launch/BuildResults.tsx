"use client";

import { Fragment, useState, type ReactNode } from "react";

import {
  all,
  Arriving,
  ResultSection,
  Waiting,
} from "@/components/composed/live-search/ResultSection";
import { Avatar } from "@/components/ui/Avatar";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import type { FounderCustomer, FounderRun } from "@/lib/api-client/client";
import type { ProductRef } from "@/lib/data/founder";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import { BUYERS_FIRST, inOrderOf, type BuildStepId } from "@/lib/founder/build-steps";
import { campaignsOf } from "@/lib/founder/campaigns";
import { companyKey } from "@/lib/founder/customers";
import { peopleOf } from "@/lib/founder/facts";
import { backsLine } from "@/lib/founder/investors";
import { leadsFrom } from "@/lib/founder/leads";
import { inOrder, sameOrder, steadyOrder } from "@/lib/founder/live";
import { bestFirst } from "@/lib/founder/match";
import type { FounderIntent } from "@/lib/founder/product";

import { CampaignCard } from "../shared/CampaignCard";
import { CompetitorCard } from "../shared/CompetitorCard";
import { SocialLinks } from "../shared/SocialLinks";
import { CompaniesFound } from "./CompaniesFound";

const FEW = 4;
const PEOPLE = 6;

function PersonTile({ customer }: { customer: FounderCustomer }) {
  const [person] = peopleOf(customer);
  return (
    <div className="flex h-full items-center gap-3 rounded-card border border-line bg-surface p-3 shadow-sm">
      <Avatar name={person.name} src={person.photo_url} size="md" />
      <div className="min-w-0 flex-1 text-sm">
        <p className="truncate font-sans-semibold text-ink">{person.name}</p>
        <p className="truncate text-ink-muted">
          {[person.title, customer.name].filter(Boolean).join(", ")}
        </p>
      </div>
      <SocialLinks links={person.links} name={person.name} />
    </div>
  );
}

/** Everything a search found, one part after the other, while it is still running. */
export function BuildResults({
  target,
  product,
  run,
  searching,
  reading,
}: {
  target: ProductRef;
  product: FounderIntent;
  run: FounderRun | null;
  searching: boolean;
  /** The website is still being read, so nothing else has begun. */
  reading: boolean;
}) {
  const contacts = useFounderContacts(target.goalId);
  const written = contacts.status === "ready" ? contacts.data : [];
  const [onScreen, setOnScreen] = useState<string[]>([]);

  const customers = run?.customers ?? [];
  const steady = searching ? steadyOrder(onScreen, customers) : null;
  // Remembered between polls, so cards already on screen keep their places as new ones arrive.
  if (steady && !sameOrder(steady, onScreen)) setOnScreen(steady);
  const leads = leadsFrom(customers, written, target.productId);
  const listed = steady
    ? inOrder(leads, steady, (lead) => companyKey(lead.customer))
    : bestFirst(leads);
  const named = listed.filter((lead) => lead.customer.contact.person);
  const people = customers.reduce((sum, customer) => sum + peopleOf(customer).length, 0);
  const competitors = run?.competitors ?? [];
  const investors = run?.investors ?? [];
  const campaigns = campaignsOf(product.customer_types, customers, written, target.productId);

  const campaignsPart =
    campaigns.length || reading ? (
      <ResultSection
        id="campaigns"
        title="Campaigns"
        sub={
          campaigns.length
            ? "One for each kind of customer, with its own companies and its own message."
            : "We start with one kind of customer. You can add more later."
        }
        href="/campaigns"
        action={campaigns.length ? all(campaigns.length, "campaign", "campaigns") : undefined}
      >
        {campaigns.length ? (
          <Arriving>
            {campaigns.slice(0, FEW).map((campaign) => (
              <CampaignCard key={campaign.type.id} campaign={campaign} searching={searching} />
            ))}
          </Arriving>
        ) : (
          <Waiting />
        )}
      </ResultSection>
    ) : null;
  const competitorsPart =
    competitors.length || searching ? (
      <ResultSection
        id="competitors"
        title={competitors.length ? `${competitors.length} competitors` : "Competitors"}
        sub={competitors.length ? undefined : "Looking for others who sell the same thing."}
        href="/companies/competitors"
        action={
          competitors.length ? all(competitors.length, "competitor", "competitors") : undefined
        }
      >
        {competitors.length ? (
          <Arriving>
            {competitors.slice(0, FEW).map((competitor) => (
              <CompetitorCard key={competitor.website} competitor={competitor} />
            ))}
          </Arriving>
        ) : (
          <Waiting />
        )}
      </ResultSection>
    ) : null;
  const companiesPart =
    listed.length || searching || reading ? (
      <CompaniesFound target={target} run={run} leads={listed} searching={searching} />
    ) : null;
  const peoplePart = named.length ? (
    <ResultSection
      id="people"
      title={`${people} ${people === 1 ? "person" : "people"} to write to`}
      href="/contacts"
      action={all(people, "person", "people")}
    >
      <Arriving>
        {named.slice(0, PEOPLE).map((lead) => (
          <PersonTile key={companyKey(lead.customer)} customer={lead.customer} />
        ))}
      </Arriving>
    </ResultSection>
  ) : null;
  const investorsPart = investors.length ? (
    <ResultSection
      id="investors"
      title={`${investors.length} ${investors.length === 1 ? "investor backs" : "investors back"} your competitors`}
      href="/companies/investors"
      action={all(investors.length, "investor", "investors")}
    >
      <Arriving>
        {investors.slice(0, FEW).map((investor) => (
          <div
            key={investor.name}
            className="flex items-center gap-3 rounded-card border border-line bg-surface p-3 text-sm shadow-sm"
          >
            <CompanyLogo logoUrl={null} seed={investor.name} size="sm" />
            <div className="min-w-0">
              <p className="truncate font-sans-semibold text-ink">{investor.name}</p>
              <p className="truncate text-ink-muted">{`Backs ${backsLine(investor)}`}</p>
            </div>
          </div>
        ))}
      </Arriving>
    </ResultSection>
  ) : null;

  const parts: { id: BuildStepId; part: ReactNode }[] = [
    { id: "campaigns", part: campaignsPart },
    { id: "competitors", part: competitorsPart },
    { id: "companies", part: companiesPart },
    { id: "people", part: peoplePart },
    { id: "investors", part: investorsPart },
  ];
  return (run ? inOrderOf(parts, BUYERS_FIRST) : parts).map(({ id, part }) => (
    <Fragment key={id}>{part}</Fragment>
  ));
}
