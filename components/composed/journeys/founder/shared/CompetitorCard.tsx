import Link from "next/link";

import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { ItemCard } from "@/components/ui/ItemCard";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderCustomer } from "@/lib/api-client/client";
import type { FounderCompetitor } from "@/lib/founder/competitors";
import { companyKey, domainOf } from "@/lib/founder/customers";
import { logoOf } from "@/lib/founder/facts";
import { siteName } from "@/lib/founder/product";

import { SocialLinks } from "./SocialLinks";

/** One competitor: who they are, and which of the founder's companies already use them. */
export function CompetitorCard({
  competitor,
  theirs = [],
  hrefOf,
}: {
  competitor: FounderCompetitor;
  theirs?: FounderCustomer[];
  hrefOf?: (customer: FounderCustomer) => string;
}) {
  const { facts } = competitor;
  const site = siteName(competitor.website);
  const extra = [facts?.industry, facts?.place, facts?.founded ? `Since ${facts.founded}` : null];
  const about = competitor.about || facts?.about;
  return (
    <ItemCard
      lead={<CompanyLogo logoUrl={logoOf(competitor)} seed={site} size="md" />}
      title={competitor.name}
      sub={
        <TextLink href={competitor.website} external>
          {site}
        </TextLink>
      }
      corner={<SocialLinks links={facts?.links} name={competitor.name} />}
    >
      {about ? <p className="mt-3 line-clamp-3 text-ink">{about}</p> : null}
      {extra.some(Boolean) ? (
        <p className="mt-2 text-xs text-ink-muted">{extra.filter(Boolean).join(" · ")}</p>
      ) : null}
      {theirs.length && hrefOf ? (
        <div className="mt-3 border-t border-line pt-3">
          <p className="text-xs font-sans-semibold text-ink-muted">
            {`${theirs.length} of your companies ${theirs.length === 1 ? "uses" : "use"} them`}
          </p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {theirs.map((customer) => (
              <li key={companyKey(customer)}>
                <Link
                  href={hrefOf(customer)}
                  scroll={false}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line-strong py-1 pl-1 pr-2.5 text-xs text-ink touch:min-h-11 hover:bg-surface-raised"
                >
                  <CompanyLogo logoUrl={logoOf(customer)} seed={domainOf(customer)} size="xs" />
                  {customer.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </ItemCard>
  );
}
