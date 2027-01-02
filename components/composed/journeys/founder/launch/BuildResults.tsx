"use client";

import { useState } from "react";

import { NoAddresses } from "@/components/composed/live-search/GreyNote";
import { SmallSection } from "@/components/composed/live-search/SmallSection";
import { Avatar } from "@/components/ui/Avatar";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import type { RailStep } from "@/components/ui/StepRail";
import type { FounderRun } from "@/lib/api-client/client";
import type { ProductRef } from "@/lib/data/founder";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import { useEmailFinders } from "@/lib/data/use-email-rule";
import { counted } from "@/lib/explore/lists";
import { campaignsOf } from "@/lib/founder/campaigns";
import { companyKey, domainOf } from "@/lib/founder/customers";
import { logoOf, peopleOf } from "@/lib/founder/facts";
import { backsLine } from "@/lib/founder/investors";
import { leadsFrom, type Lead } from "@/lib/founder/leads";
import { inOrder, liveCustomerHref, sameOrder, steadyOrder } from "@/lib/founder/live";
import { bestFirst } from "@/lib/founder/match";
import { siteName, type FounderIntent } from "@/lib/founder/product";

import { CompaniesFound } from "./CompaniesFound";

const personOf = ({ customer }: Lead) => peopleOf(customer)[0];

/** Everything a search found, one part after the other, while it is still running. The best
 * company goes first only when it ends: until then a better one can still come. */
export function BuildResults({
  target,
  product,
  run,
  searching,
  steps,
}: {
  target: ProductRef;
  product: FounderIntent;
  run: FounderRun;
  searching: boolean;
  steps: RailStep[];
}) {
  const contacts = useFounderContacts(target.goalId);
  const finders = useEmailFinders();
  const written = contacts.status === "ready" ? contacts.data : [];
  const [onScreen, setOnScreen] = useState<string[]>([]);

  const customers = run.customers ?? [];
  const steady = searching ? steadyOrder(onScreen, customers) : null;
  // Remembered between polls, so cards already on screen keep their places as new ones arrive.
  if (steady && !sameOrder(steady, onScreen)) setOnScreen(steady);
  const leads = leadsFrom(customers, written, target.productId);
  const listed = steady
    ? inOrder(leads, steady, (lead) => companyKey(lead.customer))
    : bestFirst(leads);

  // Nothing was found, which the page says once, with what to do about it.
  if (!searching && !customers.length) return null;

  const step = (id: string) => steps.find((each) => each.id === id) as RailStep;
  const named = listed.filter(personOf);
  const addressed = listed.filter((lead) => lead.customer.contact.email?.value?.trim());
  const people = customers.reduce((sum, customer) => sum + peopleOf(customer).length, 0);
  const competitors = run.competitors ?? [];
  const investors = run.investors ?? [];
  const campaigns = campaignsOf(product.customer_types, customers, written, target.productId);
  const soFar = searching ? " so far" : "";

  const openOf = (lead: Lead) => ({
    key: companyKey(lead.customer),
    href: liveCustomerHref(run, lead.customer),
    panel: true,
  });
  const faceOf = (lead: Lead) => {
    const person = personOf(lead);
    return person ? (
      <Avatar name={person.name} src={person.photo_url} size="row" />
    ) : (
      <CompanyLogo logoUrl={logoOf(lead.customer)} seed={domainOf(lead.customer)} size="row" />
    );
  };

  return (
    <>
      <CompaniesFound target={target} run={run} leads={listed} searching={searching} />
      <SmallSection
        step={step("people")}
        searching={searching}
        title={
          people ? `${counted(people, "person", "people")}${soFar || " to write to"}` : undefined
        }
        items={named.map((lead) => ({
          ...openOf(lead),
          lead: faceOf(lead),
          name: personOf(lead).name,
          line: [personOf(lead).title, lead.customer.name].filter(Boolean).join(", "),
        }))}
        total={people}
        words={["person", "people"]}
        href="/contacts"
        empty="We found nobody by name. Each company's page shows how to reach it."
      />
      <SmallSection
        step={step("emails")}
        searching={searching}
        title={
          addressed.length
            ? `${counted(addressed.length, "email address", "email addresses")}${soFar}`
            : undefined
        }
        items={addressed.map((lead) => ({
          ...openOf(lead),
          lead: faceOf(lead),
          name: personOf(lead)?.name ?? lead.customer.name,
          line: lead.customer.contact.email?.value,
        }))}
        words={["address", "addresses"]}
        href="/contacts"
        empty={<NoAddresses finders={finders} page="Each company's page" />}
      />
      <SmallSection
        step={step("campaigns")}
        searching={searching}
        title={campaigns.length ? counted(campaigns.length, "campaign", "campaigns") : undefined}
        items={campaigns.map(({ type, companies }) => ({
          key: type.id,
          icon: "flag",
          name: type.name,
          line: companies.length
            ? `${counted(companies.length, "company", "companies")}${soFar}`
            : searching
              ? "Looking for the first company"
              : "No company found yet",
          href: "/campaigns",
        }))}
        words={["campaign", "campaigns"]}
        href="/campaigns"
        empty="You have no campaign yet. One starts when you say who buys your product."
      />
      <SmallSection
        step={step("competitors")}
        searching={searching}
        title={
          competitors.length ? counted(competitors.length, "competitor", "competitors") : undefined
        }
        items={competitors.map((competitor) => ({
          key: competitor.website,
          lead: (
            <CompanyLogo
              logoUrl={logoOf(competitor)}
              seed={siteName(competitor.website)}
              size="row"
            />
          ),
          name: competitor.name,
          line: competitor.about || competitor.facts?.about || siteName(competitor.website),
          href: "/companies/competitors",
        }))}
        words={["competitor", "competitors"]}
        href="/companies/competitors"
        empty="We found nobody who sells the same thing."
      />
      <SmallSection
        step={step("investors")}
        searching={searching}
        title={
          investors.length
            ? `${counted(investors.length, "investor backs", "investors back")} your competitors`
            : undefined
        }
        items={investors.map((investor) => ({
          key: investor.name,
          lead: <CompanyLogo logoUrl={null} seed={investor.name} size="row" />,
          name: investor.name,
          line: `Backs ${backsLine(investor)}`,
          href: "/companies/investors",
        }))}
        words={["investor", "investors"]}
        href="/companies/investors"
        empty="We found no investors behind your competitors."
      />
    </>
  );
}
