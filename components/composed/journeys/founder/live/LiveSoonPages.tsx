"use client";

import { RowLink } from "@/components/composed/workspace/Claim";
import { ComingSoon } from "@/components/composed/workspace/ComingSoon";
import { PageTitle } from "@/components/composed/workspace/PageTitle";

const READY = [
  { name: "Your product", line: "What you sell and who could buy it.", href: "/product" },
  { name: "Customers", line: "Who could buy it, with proof.", href: "/companies" },
  { name: "Competitors", line: "Who sells something similar.", href: "/companies/competitors" },
];

const RESEARCH_SOON = [
  { name: "Market", line: "Problems your buyers talk about, and recent movement." },
  { name: "Partnerships", line: "Companies worth working with." },
  { name: "Go to market", line: "Channels and topics to reach your buyers." },
  { name: "Projects", line: "Plan your outreach and approve each step." },
];

const PEOPLE_SOON = [
  { name: "Buyers", line: "Everyone to write to, in one list." },
  { name: "Co-founders", line: "People with the skills you are missing." },
  { name: "Similar founders", line: "Founders who sell to the same kind of customer." },
  { name: "Advisors", line: "Experts in your market." },
  { name: "Investors", line: "Investors who back products like yours." },
  { name: "Partners", line: "Distributors, integrations and referrals." },
];

export function LiveResearchPage() {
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
      <ComingSoon items={RESEARCH_SOON} />
    </div>
  );
}

export function LivePeoplePage() {
  return (
    <div className="max-w-3xl space-y-6">
      <PageTitle title="People" sub="Founders, buyers and partners." />
      <p className="text-sm text-ink">
        For now, the person to write to is shown next to each customer.{" "}
        <RowLink href="/companies">See your customers</RowLink>
      </p>
      <ComingSoon items={PEOPLE_SOON} />
    </div>
  );
}
