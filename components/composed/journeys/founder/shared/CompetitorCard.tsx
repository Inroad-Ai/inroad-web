import Link from "next/link";

import { CompanyLogo } from "@/components/ui/CompanyLogo";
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
    <article className="flex h-full flex-col rounded-card border border-line bg-surface p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <CompanyLogo logoUrl={logoOf(competitor)} seed={site} size="md" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-sans-semibold text-ink">{competitor.name}</h3>
          <p className="truncate text-xs">
            <TextLink href={competitor.website} external>
              {site}
            </TextLink>
          </p>
        </div>
        <SocialLinks links={facts?.links} name={competitor.name} />
      </div>
      {about ? <p className="mt-3 line-clamp-3 text-sm text-ink">{about}</p> : null}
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
    </article>
  );
}
