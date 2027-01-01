import { ResultSection } from "@/components/composed/live-search/ResultSection";
import { Skeleton } from "@/components/ui/Skeleton";
import { TextLink } from "@/components/ui/TextLink";
import type { ProductSuggestion } from "@/lib/api-client/client";
import { suggestedCampaigns } from "@/lib/founder/campaigns";
import type { CompanyFacts } from "@/lib/founder/facts";
import type { FounderIntent } from "@/lib/founder/product";
import { siteRows } from "@/lib/founder/site-read";

import { SiteCard } from "./SiteCard";

const SHOWN = 6;
const SEGMENTS = 3;

/** What was read about the product: its own icon and line first, a moment after the website is
 * sent, then every fact the full read found with the page it came from. */
export function ProductFound({
  product,
  read,
  website,
  facts,
  looking,
  reading,
}: {
  product: FounderIntent;
  read: ProductSuggestion | null;
  website: string | null;
  facts: CompanyFacts | null;
  looking: boolean;
  reading: boolean;
}) {
  const saved = product.product;
  const rows = read ? siteRows(read).slice(0, SHOWN) : [];
  const shown: CompanyFacts | null = facts
    ? { ...facts, name: saved?.name || facts.name, about: saved?.one_liner || facts.about }
    : saved
      ? { name: saved.name, about: saved.one_liner }
      : null;
  const speaksTo = (read?.segments ?? []).slice(0, SEGMENTS);
  const more = !reading && suggestedCampaigns(read, product.customer_types).length > 0;
  if (!website && !saved) return null;
  return (
    <ResultSection
      id="product"
      title={reading ? "What we are reading about your product" : "What we read about your product"}
      href={reading ? undefined : "/product"}
      action="See the website report"
    >
      <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2">
        <div className="grid min-w-0 gap-3">
          <SiteCard
            website={website ?? saved?.name ?? ""}
            facts={shown}
            looking={looking && !shown}
          />
          {speaksTo.length ? (
            <div className="rounded-card border border-line bg-surface p-5 shadow-sm">
              <h4 className="text-xs text-ink-muted">Who your website speaks to</h4>
              <ul className="mt-2 grid gap-2 text-sm">
                {speaksTo.map((segment) => (
                  <li key={segment.name}>
                    <p className="font-sans-semibold text-ink">{segment.name}</p>
                    <p className="line-clamp-1 text-ink-muted">{segment.why}</p>
                  </li>
                ))}
              </ul>
              {more ? (
                <p className="mt-3 text-sm text-ink-muted">
                  We only look for who you asked for.{" "}
                  <TextLink href="/campaigns">Add another kind of buyer</TextLink>
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
        <div className="rounded-card border border-line bg-surface p-5 shadow-sm">
          {rows.length ? (
            <dl className="grid gap-3 text-sm">
              {rows.map((row, index) => (
                <div
                  key={row.label}
                  className="animate-fade-up"
                  style={{ animationDelay: `${index * 60}ms` }}
                >
                  <dt className="text-xs text-ink-muted">{row.label}</dt>
                  <dd className="line-clamp-2 text-ink">
                    {row.value}
                    {row.url ? (
                      <>
                        {" "}
                        <TextLink href={row.url} external>
                          Page
                        </TextLink>
                      </>
                    ) : null}
                  </dd>
                </div>
              ))}
            </dl>
          ) : reading ? (
            <div>
              <p className="text-sm text-ink-muted">
                We open about 10 pages: home, pricing, customers. Then we look for companies.
              </p>
              <div className="mt-4 grid gap-3">
                {["w-3/4", "w-full", "w-2/3", "w-1/2"].map((width) => (
                  <Skeleton key={width} className={`h-2.5 ${width}`} />
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-ink">{saved?.description || saved?.one_liner}</p>
          )}
        </div>
      </div>
    </ResultSection>
  );
}
