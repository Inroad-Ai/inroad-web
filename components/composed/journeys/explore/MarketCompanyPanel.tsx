"use client";

import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { PanelFrame, SidePanel } from "@/components/ui/SidePanel";
import { TextLink } from "@/components/ui/TextLink";
import type { ExploreCompany } from "@/lib/data/explore";
import {
  chargeLabel,
  countryLabel,
  foundedLabel,
  fundingLine,
  peopleLabel,
  sourceName,
} from "@/lib/explore/company-facts";

import { UnknownFact } from "./UnknownFact";
import { WatchSwitch } from "./WatchSwitch";

function Fact({ label, value, link }: { label: string; value: string | null; link?: string }) {
  return (
    <div className="grid grid-cols-3 gap-3 border-t border-line py-3 first:border-t-0">
      <dt className="text-ink-muted">{label}</dt>
      <dd className="col-span-2 break-words text-ink">
        {value ?? <UnknownFact />}
        {value && link ? (
          <span className="mt-0.5 block text-xs">
            <TextLink href={link} external>
              See the page
            </TextLink>
          </span>
        ) : null}
      </dd>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 text-sm font-sans-semibold text-ink">{title}</h3>
      {children}
    </section>
  );
}

/** One company, over the list or the map it was opened from. */
export function MarketCompanyPanel({
  company,
  slug,
  onClose,
}: {
  company: ExploreCompany;
  slug: string;
  onClose: () => void;
}) {
  return (
    <SidePanel size="read" label={company.name} onClose={onClose}>
      <PanelFrame
        lead={<CompanyLogo logoUrl={null} seed={company.name} size="md" />}
        title={company.name}
        sub={company.oneLine}
        onClose={onClose}
        footer={
          <>
            <WatchSwitch company={company} slug={slug} />
            <span aria-hidden className="text-sm text-ink">
              Watch, and see its news on Home
            </span>
            {company.site ? (
              <div className="ml-auto">
                <Button
                  href={company.site}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="quiet"
                >
                  Open website
                </Button>
              </div>
            ) : null}
          </>
        }
      >
        <div className="grid auto-rows-max grid-cols-1 content-start gap-6 text-sm split:grid-cols-main-side">
          <div className="grid min-w-0 content-start gap-6">
            <Section title="What they said">
              <blockquote className="border-l-2 border-line pl-3 text-ink">
                &ldquo;{company.quote}&rdquo;
              </blockquote>
              {company.quoteUrl ? (
                <p className="mt-2 pl-3 text-xs">
                  <TextLink href={company.quoteUrl} external>
                    See the page
                  </TextLink>
                </p>
              ) : null}
            </Section>
            <Section title="Facts">
              <dl>
                <Fact label="Part" value={company.subIndustry} />
                <Fact label="Started" value={foundedLabel(company.foundedYear)} />
                <Fact label="Team" value={peopleLabel(company.teamSize)} />
                <Fact label="Country" value={countryLabel(company.country)} />
                <Fact label="Money" value={fundingLine(company.latestFunding)} />
                <Fact
                  label="Charges"
                  value={chargeLabel(company.charge)}
                  link={company.chargeUrl}
                />
              </dl>
            </Section>
          </div>
          <div className="grid min-w-0 content-start gap-6">
            <Section title="What we counted">
              <dl>
                <Fact label="Software roles, 90 days" value={String(company.softwareRoles90d)} />
                <Fact label="Hiring posts, 90 days" value={String(company.hiringPosts90d)} />
                <Fact label="Funding rounds, 12 months" value={String(company.fundingRounds12m)} />
              </dl>
            </Section>
            {company.sources.length > 0 ? (
              <Section title="Where this came from">
                <ul className="space-y-1.5">
                  {company.sources.map((source) => (
                    <li key={`${source.name}:${source.url ?? ""}`}>
                      {source.url ? (
                        <TextLink href={source.url} external>
                          {sourceName(source.name)}
                        </TextLink>
                      ) : (
                        sourceName(source.name)
                      )}
                    </li>
                  ))}
                </ul>
              </Section>
            ) : null}
          </div>
        </div>
      </PanelFrame>
    </SidePanel>
  );
}
