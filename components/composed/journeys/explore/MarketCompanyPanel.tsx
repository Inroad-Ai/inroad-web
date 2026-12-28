"use client";

import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { CloseIcon } from "@/components/ui/Icons";
import { IconButton } from "@/components/ui/IconButton";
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
    <div className="flex h-full flex-col">
      <header className="flex items-start gap-3 border-b border-line p-5">
        <CompanyLogo logoUrl={null} seed={company.name} size="md" />
        <div className="min-w-0 flex-1">
          <h2 className="break-words text-xl font-sans-semibold text-ink">{company.name}</h2>
          <p className="mt-1 text-sm text-ink-muted">{company.oneLine}</p>
        </div>
        <IconButton label="Close" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </header>

      <div className="grid flex-1 auto-rows-max content-start gap-6 overflow-y-auto p-5 text-sm">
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
            <Fact label="Charges" value={chargeLabel(company.charge)} link={company.chargeUrl} />
          </dl>
        </Section>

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

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line p-5">
        <div className="flex items-center gap-3 text-sm text-ink">
          <WatchSwitch company={company} slug={slug} />
          <span aria-hidden>Watch, and see its news on Home</span>
        </div>
        {company.site ? (
          <Button
            href={company.site}
            target="_blank"
            rel="noopener noreferrer"
            variant="quiet"
            size="md"
          >
            Open website
          </Button>
        ) : null}
      </footer>
    </div>
  );
}
