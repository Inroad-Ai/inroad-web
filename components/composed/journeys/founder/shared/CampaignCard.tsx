import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Ic } from "@/components/ui/kit";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { campaignFacts, percent, type Campaign } from "@/lib/founder/campaigns";
import { companyKey, domainOf } from "@/lib/founder/customers";
import { logoOf } from "@/lib/founder/facts";

const LOGOS = 5;

function Logos({ campaign }: { campaign: Campaign }) {
  const shown = campaign.companies.slice(0, LOGOS);
  const more = campaign.companies.length - shown.length;
  return (
    <ul className="flex flex-wrap items-center gap-2">
      {shown.map((company) => (
        <li
          key={companyKey(company)}
          className="flex max-w-full items-center gap-1.5 rounded-full border border-line bg-surface py-1 pl-1 pr-2.5 text-xs text-ink"
        >
          <CompanyLogo logoUrl={logoOf(company)} seed={domainOf(company)} size="xs" />
          <span className="truncate">{company.name}</span>
        </li>
      ))}
      {more > 0 ? <li className="text-xs text-ink-muted">{`and ${more} more`}</li> : null}
    </ul>
  );
}

/** One kind of customer: why they buy, how to spot them, who to write to and what was found. */
export function CampaignCard({
  campaign,
  searching = false,
  href,
}: {
  campaign: Campaign;
  /** Companies are still coming in, so none yet does not mean none. */
  searching?: boolean;
  /** Opens its companies. */
  href?: string;
}) {
  const { type, companies, share } = campaign;
  const facts = campaignFacts(campaign);
  return (
    <article className="flex h-full flex-col rounded-card border border-line bg-surface p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-accent-subtle text-accent">
          <Ic n="flag" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="break-words text-base font-sans-semibold text-ink">{type.name}</h3>
          {companies.length ? (
            <div className="mt-1.5 flex items-center gap-2 text-xs text-ink-muted">
              <ProgressBar value={share} className="w-20" />
              {`${percent(share)} of the companies we found`}
            </div>
          ) : searching ? (
            <p className="mt-0.5 text-xs text-ink-muted">Looking for the first company</p>
          ) : null}
        </div>
      </div>
      {type.description && type.description !== type.name ? (
        <p className="mt-3 text-sm text-ink">{type.description}</p>
      ) : null}
      {facts.length ? (
        <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-y border-line py-3">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dd className="text-lg font-sans-semibold tabular-nums text-ink">{fact.value}</dd>
              <dt className="text-xs text-ink-muted">{fact.label}</dt>
            </div>
          ))}
        </dl>
      ) : null}
      {type.signals.length ? (
        <div className="mt-4">
          <h4 className="text-xs font-sans-semibold text-ink-muted">Signs they need it now</h4>
          <ul className="mt-1.5 grid gap-1 text-sm text-ink">
            {type.signals.slice(0, 4).map((signal) => (
              <li key={signal} className="flex gap-2">
                <span className="mt-0.5 text-success">
                  <Ic n="check" size="s" />
                </span>
                {signal}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {type.buyer_titles?.length ? (
        <div className="mt-4">
          <h4 className="text-xs font-sans-semibold text-ink-muted">Who we write to</h4>
          <p className="mt-1 text-sm text-ink">{type.buyer_titles.slice(0, 4).join(", ")}</p>
        </div>
      ) : null}
      {companies.length ? (
        <div className="mt-4">
          <Logos campaign={campaign} />
        </div>
      ) : null}
      {href && companies.length ? (
        <div className="mt-auto pt-4">
          <Button href={href} size="sm" variant="quiet">
            {`See ${companies.length === 1 ? "the company" : `the ${companies.length} companies`}`}
          </Button>
        </div>
      ) : null}
    </article>
  );
}

/** A kind of customer the website names, offered as a campaign. */
export function SuggestedCampaign({
  name,
  why,
  busy,
  onAdd,
}: {
  name: string;
  why: string;
  busy: boolean;
  onAdd: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-3 py-3 text-sm">
      <div className="min-w-0">
        <p className="font-sans-semibold text-ink">{name}</p>
        <p className="mt-0.5 text-ink-muted">{why}</p>
      </div>
      <Chip dashed disabled={busy} onClick={onAdd} aria-label={`Add a campaign for ${name}`}>
        Add
      </Chip>
    </div>
  );
}
