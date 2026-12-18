import { Button } from "@/components/ui/Button";
import { Provenance } from "@/components/ui/Provenance";
import type { FounderIntent } from "@/lib/founder/product";
import { splitList } from "@/lib/founder/product";
import { siteSource, type SiteRow } from "@/lib/founder/site-read";

import { OutLink } from "./OutLink";

const KIND = { software: "Software", physical: "Physical product", service: "Service" };

const EXCLUDE = {
  giants: "very large companies",
  chains: "chains",
  agencies: "agencies",
  competitors: "competitors",
  government: "government",
};

function Row({
  label,
  value,
  site,
  onEdit,
}: {
  label: string;
  value: string | null | undefined;
  site: SiteRow[];
  onEdit: () => void;
}) {
  const from = siteSource(site, label, value ?? "");
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] gap-4 border-b border-line py-4">
      <dt className="text-sm text-ink-muted">{label}</dt>
      <dd className="min-w-0 text-ink">
        {value || <span className="text-ink-muted">Not given</span>}
        {value ? (
          <div className="mt-1">
            {from ? (
              <span className="inline-flex flex-wrap items-center gap-2">
                <Provenance kind="public" label="From your site" />
                {from.url ? (
                  <OutLink href={from.url}>
                    {from.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
                  </OutLink>
                ) : null}
              </span>
            ) : (
              <Provenance kind="told" label="You told us" />
            )}
          </div>
        ) : null}
      </dd>
      <div>
        <Button size="xs" variant="ghost" onClick={onEdit} aria-label={`Edit ${label}`}>
          Edit
        </Button>
      </div>
    </div>
  );
}

function wherePhrase(where: FounderIntent["where"]): string {
  if (!where || where.scope === "worldwide") return "Anywhere";
  if (where.scope === "cities") return `${where.cities.join(", ")} (${where.countries.join(", ")})`;
  return where.countries.join(", ");
}

/** The saved product as rows to confirm, each marked with where it came from. */
export function ProductSummary({
  saved,
  site,
  showMore,
  onToggleMore,
  onEdit,
}: {
  saved: FounderIntent;
  /** What the last read of the founder's site found; empty when it was never read. */
  site: SiteRow[];
  showMore: boolean;
  onToggleMore: () => void;
  onEdit: () => void;
}) {
  const product = saved.product;
  if (!product) return null;
  const whoPays = splitList(saved.customer_types.flatMap((type) => type.buyer_titles));
  const leftOut = [
    ...saved.exclude.kinds.map((kind) => EXCLUDE[kind]),
    ...(saved.exclude.companies.length
      ? [`${saved.exclude.companies.length} named companies`]
      : []),
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div>
        <dl className="border-t border-line">
          <Row label="What it does" value={product.one_liner} site={site} onEdit={onEdit} />
          <Row label="Who pays" value={whoPays.join(", ")} site={site} onEdit={onEdit} />
          <Row label="Price" value={product.price} site={site} onEdit={onEdit} />
          <Row label="Category" value={product.category} site={site} onEdit={onEdit} />
          {showMore ? (
            <>
              <Row label="Description" value={product.description} site={site} onEdit={onEdit} />
              <Row label="Kind" value={KIND[product.kind]} site={site} onEdit={onEdit} />
              <Row label="Website" value={product.website} site={site} onEdit={onEdit} />
              <Row
                label="Features"
                value={product.features.join(", ")}
                site={site}
                onEdit={onEdit}
              />
              <Row
                label="Works with"
                value={product.works_with.join(", ")}
                site={site}
                onEdit={onEdit}
              />
            </>
          ) : null}
        </dl>
        <Button className="mt-3" size="xs" variant="quiet" onClick={onToggleMore}>
          {showMore ? "Fewer details" : "More details"}
        </Button>
      </div>

      <div className="space-y-5">
        <section className="rounded-md border border-line p-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-sans-semibold text-ink">Who could buy it</h2>
            <Button size="xs" variant="ghost" onClick={onEdit}>
              Edit
            </Button>
          </div>
          <ul className="mt-2 divide-y divide-line">
            {saved.customer_types.map((type) => (
              <li key={type.id} className="py-2.5">
                <p className="text-sm font-sans-semibold text-ink">{type.name}</p>
                <p className="line-clamp-2 text-sm text-ink-muted">{type.description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-md border border-line p-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-sans-semibold text-ink">Questions that change the search</h2>
            <Button size="xs" variant="ghost" onClick={onEdit}>
              Edit
            </Button>
          </div>
          <dl className="mt-2 space-y-2 text-sm">
            <div>
              <dt className="text-ink-muted">Which places first?</dt>
              <dd className="text-ink">{wherePhrase(saved.where)}</dd>
            </div>
            <div>
              <dt className="text-ink-muted">Who to leave out?</dt>
              <dd className="text-ink">{leftOut.length ? leftOut.join(", ") : "Nobody"}</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
