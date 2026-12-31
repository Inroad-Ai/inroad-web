import Link from "next/link";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Panel } from "@/components/ui/Panel";
import { Spinner } from "@/components/ui/Spinner";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderRun } from "@/lib/api-client/client";
import { companyKey, domainOf } from "@/lib/founder/customers";
import type { YesItem } from "@/lib/founder/daily";
import { logoOf } from "@/lib/founder/facts";
import type { Lead } from "@/lib/founder/leads";
import { liveCustomerHref } from "@/lib/founder/live";

import { LeadStatus } from "../live/LeadStatus";

function YesRow({ title, why, action }: { title: string; why: string; action: ReactNode }) {
  return (
    <li className="flex flex-wrap items-center gap-3 py-3 text-sm first:pt-0 last:pb-0">
      <div className="min-w-0 flex-1">
        <p className="break-words font-sans-semibold text-ink">{title}</p>
        <p className="line-clamp-2 text-ink-muted">{why}</p>
      </div>
      {action}
    </li>
  );
}

/** Written emails to read and companies to decide on. */
export function NeedsYes({
  items,
  run,
  writing,
}: {
  items: YesItem[];
  run: FounderRun;
  /** A search is still running. */
  writing: boolean;
}) {
  return (
    <Panel
      title="Needs your yes"
      action={items.length ? <Badge tone="warning">{items.length}</Badge> : undefined}
    >
      {items.length === 0 ? (
        <p className="text-sm text-ink-muted">
          {writing
            ? "Your first email shows here when it is written. You can look around until then."
            : "Nothing waits for your yes. We show the next one here."}
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {items.map((item, index) =>
            item.kind === "email" ? (
              <YesRow
                key={item.contact.person_id}
                title={`Email to ${item.contact.name}`}
                why={item.contact.customer.why || item.contact.customer.name}
                action={
                  <Button
                    size="sm"
                    variant={index === 0 ? "primary" : "quiet"}
                    href={`/messages/new?person=${item.contact.person_id}`}
                  >
                    Read the email
                  </Button>
                }
              />
            ) : (
              <YesRow
                key={companyKey(item.customer)}
                title={`Is ${item.customer.name} a fit?`}
                why="We found no person to write to"
                action={
                  <Button size="sm" variant="quiet" href={liveCustomerHref(run, item.customer)}>
                    Decide
                  </Button>
                }
              />
            ),
          )}
        </ul>
      )}
    </Panel>
  );
}

/** A few companies, each with why now. */
export function CompanyRows({
  title,
  leads,
  run,
}: {
  title: string;
  leads: Lead[];
  run: FounderRun;
}) {
  return (
    <Panel title={title} action={<TextLink href="/companies">See all</TextLink>}>
      <ul className="divide-y divide-line">
        {leads.map((lead) => {
          const { customer } = lead;
          return (
            <li key={companyKey(customer)}>
              <Link
                href={liveCustomerHref(run, customer)}
                className="flex items-center gap-3 rounded-sm py-2.5 text-sm hover:bg-surface-raised"
              >
                <CompanyLogo logoUrl={logoOf(customer)} seed={domainOf(customer)} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block break-words font-sans-semibold text-ink">
                    {customer.name}
                  </span>
                  <span className="line-clamp-2 text-ink-muted">
                    {customer.checking ? (
                      <span className="flex items-center gap-2">
                        <Spinner />
                        Checking...
                      </span>
                    ) : (
                      customer.why || "No reason read yet"
                    )}
                  </span>
                </span>
                {customer.checking ? null : <LeadStatus lead={lead} />}
              </Link>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
