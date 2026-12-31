/** A campaign is one kind of customer and everything found for it: the companies, the people
 * and how far the messages have got. Counted from the search and the contacts, never guessed. */

import type { FounderContact, FounderCustomer, ProductSuggestion } from "@/lib/api-client/client";

import { peopleOf } from "./facts";
import { leadsFrom } from "./leads";
import { isChecking } from "./live";
import type { FounderIntent } from "./product";

type CustomerType = FounderIntent["customer_types"][number];

export interface Campaign {
  type: CustomerType;
  companies: FounderCustomer[];
  /** Its part of all the companies found, 0 to 1. */
  share: number;
  people: number;
  /** Companies with an address to write to. */
  reachable: number;
  sent: number;
  replied: number;
}

export function campaignsOf(
  types: CustomerType[],
  customers: FounderCustomer[],
  contacts: FounderContact[],
  productId: string,
): Campaign[] {
  const leads = leadsFrom(customers, contacts, productId);
  return types.map((type) => {
    const own = leads.filter((lead) => lead.customer.customer_type === type.id);
    const count = (test: (lead: (typeof own)[number]) => boolean) => own.filter(test).length;
    return {
      type,
      companies: own.map((lead) => lead.customer),
      share: customers.length ? own.length / customers.length : 0,
      people: own.reduce((sum, lead) => sum + peopleOf(lead.customer).length, 0),
      reachable: count(
        (lead) => !isChecking(lead.customer) && (lead.state === "ready" || lead.state === "unsure"),
      ),
      sent: count((lead) => lead.stage === "sent" || lead.stage === "replied"),
      replied: count((lead) => lead.stage === "replied"),
    };
  });
}

export const percent = (share: number): string => `${Math.round(share * 100)}%`;

type Segment = NonNullable<ProductSuggestion["segments"]>[number];

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Kinds of customer the website names that no campaign covers yet. */
export function suggestedCampaigns(
  read: ProductSuggestion | null | undefined,
  types: CustomerType[],
): Segment[] {
  return (read?.segments ?? []).filter((seg) => !types.some((type) => same(type.name, seg.name)));
}

/** "2 people, 1 with an email", with only what there is. */
export function campaignFacts(campaign: Campaign): { value: number; label: string }[] {
  return [
    { value: campaign.companies.length, label: "Companies" },
    { value: campaign.people, label: "People" },
    { value: campaign.reachable, label: "With an email" },
    { value: campaign.sent, label: "Written to" },
    { value: campaign.replied, label: "Replied" },
  ].filter((fact) => fact.value > 0);
}
