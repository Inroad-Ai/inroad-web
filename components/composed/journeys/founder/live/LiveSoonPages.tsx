"use client";

import { useState } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { RowLink } from "@/components/composed/workspace/Claim";
import { ComingSoon } from "@/components/composed/workspace/ComingSoon";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Avatar } from "@/components/ui/Avatar";
import { Tabs } from "@/components/ui/Tabs";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderCustomer } from "@/lib/api-client/client";
import { waysToReach } from "@/lib/founder/customers";

import { OutLink } from "./OutLink";
import { SearchGate } from "./SearchGate";

const READY = [
  { name: "Your product", line: "What you sell and who could buy it.", href: "/product" },
  { name: "Customers", line: "Who could buy it, with proof.", href: "/companies" },
  { name: "Competitors", line: "Who sells something similar.", href: "/companies/competitors" },
];

const DISCOVER_TABS = [
  {
    id: "market",
    label: "Market",
    held: [
      { name: "Segments by count", line: "How many companies of each kind, with the source." },
      { name: "Problems they talk about", line: "From job posts and reviews." },
      { name: "Recent movement", line: "Openings, funding and rule changes, dated." },
    ],
  },
  {
    id: "partners",
    label: "Partnerships",
    held: [
      {
        name: "Companies that serve your buyers",
        line: "Tagged distribution, integration or referral.",
      },
      { name: "Partnership draft", line: "A first note you review before it is sent." },
    ],
  },
  {
    id: "gtm",
    label: "Go to market",
    held: [
      { name: "Channels with evidence", line: "Where your buyers spend attention." },
      { name: "Content gaps", line: "Topics nobody covers well yet." },
      { name: "A first test", line: "One small, specific thing to try." },
    ],
  },
  {
    id: "projects",
    label: "Projects",
    held: [{ name: "Outreach projects", line: "Plan your outreach and approve each step." }],
  },
];

export function LiveResearchPage() {
  const [tab, setTab] = useState(DISCOVER_TABS[0].id);
  const current = DISCOVER_TABS.find((item) => item.id === tab) ?? DISCOVER_TABS[0];
  return (
    <div className="max-w-3xl space-y-6">
      <PageTitle title="Discover" sub="Find customers for your product." />
      <ul className="divide-y divide-line rounded-md border border-line">
        {READY.map((item) => (
          <li key={item.href} className="flex items-center justify-between gap-4 p-4">
            <div>
              <p className="font-sans-semibold text-ink">{item.name}</p>
              <p className="text-sm text-ink-muted">{item.line}</p>
            </div>
            <RowLink href={item.href}>Open</RowLink>
          </li>
        ))}
      </ul>
      <div>
        <Tabs
          variant="underline"
          activeId={current.id}
          onChange={setTab}
          items={DISCOVER_TABS.map(({ id, label }) => ({ id, label }))}
        />
        <div className="mt-4">
          <ComingSoon title={`${current.label}: coming soon`} items={current.held} />
        </div>
      </div>
    </div>
  );
}

const PEOPLE_TABS = [
  { id: "buyers", label: "Buyers" },
  { id: "founders", label: "Similar founders" },
  { id: "advisors", label: "Advisors" },
  { id: "cofounders", label: "Potential co-founders" },
  { id: "investors", label: "Investors" },
];

const PEOPLE_HELD: Record<string, { name: string; line: string }[]> = {
  founders: [{ name: "Similar founders", line: "Founders who sell to the same kind of customer." }],
  advisors: [{ name: "Advisors", line: "People who know your buyers." }],
  cofounders: [
    { name: "Potential co-founders", line: "People with the skills you are missing." },
    { name: "Request an introduction", line: "The other person accepts or declines." },
  ],
  investors: [{ name: "Investors", line: "Investors who back products like yours." }],
};

function Buyers({ customers }: { customers: FounderCustomer[] }) {
  const named = [...customers]
    .sort((a, b) => a.rank - b.rank)
    .filter((customer) => customer.contact.person);
  if (named.length === 0) {
    return (
      <EmptyBlock title="No buyers named yet">
        The latest search did not name a person at any customer.{" "}
        <TextLink href="/companies">See your customers</TextLink>
      </EmptyBlock>
    );
  }
  return (
    <ul className="divide-y divide-line rounded-md border border-line">
      {named.map((customer) => {
        const person = customer.contact.person!;
        const best = waysToReach(customer)[0];
        return (
          <li key={customer.rank} className="flex items-start gap-3 p-4">
            <Avatar name={person.name} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="font-sans-semibold text-ink">
                <OutLink href={person.source_url}>{person.name}</OutLink>
              </p>
              <p className="text-sm text-ink-muted">
                {person.title ? `${person.title}, ` : ""}
                <OutLink href={customer.url}>{customer.name}</OutLink>
              </p>
              <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{customer.why}</p>
              <p className="mt-1 break-words text-sm text-ink">
                {best ? (
                  <a href={best.href} className="underline underline-offset-4">
                    {best.text}
                  </a>
                ) : (
                  <span className="text-ink-muted">No way to reach them found</span>
                )}
                {best?.note ? (
                  <span className="ml-2 text-xs text-ink-muted">{best.note}</span>
                ) : null}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function LivePeoplePage() {
  const [tab, setTab] = useState(PEOPLE_TABS[0].id);
  const label = PEOPLE_TABS.find((item) => item.id === tab)?.label ?? "";
  return (
    <SearchGate title="People">
      {({ run }) => (
        <div className="max-w-3xl space-y-5">
          <PageTitle title="People" sub={`The people to talk to about ${run.product.name}.`} />
          <Tabs variant="underline" activeId={tab} onChange={setTab} items={PEOPLE_TABS} />
          {tab === "buyers" ? (
            <Buyers customers={run.customers ?? []} />
          ) : (
            <ComingSoon title={`${label}: coming soon`} items={PEOPLE_HELD[tab] ?? []} />
          )}
        </div>
      )}
    </SearchGate>
  );
}
