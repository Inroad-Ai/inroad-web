import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Skeleton } from "@/components/ui/Skeleton";
import { Spinner } from "@/components/ui/Spinner";
import type { CompanyFacts } from "@/lib/founder/facts";
import { siteName } from "@/lib/founder/product";

import { SocialLinks } from "../shared/SocialLinks";

/** The founder's own product as its home page shows it: icon, name and line. */
export function SiteCard({
  website,
  facts,
  looking,
  note = null,
}: {
  website: string;
  facts: CompanyFacts | null;
  looking: boolean;
  note?: string | null;
}) {
  const site = siteName(website);
  const extra = [facts?.industry, facts?.place, facts?.founded ? `Since ${facts.founded}` : null];
  return (
    <section
      aria-live="polite"
      className="rounded-card border border-accent-line bg-gradient-to-b from-surface to-accent-subtle p-5"
    >
      <div className="flex items-start gap-3">
        <CompanyLogo logoUrl={facts?.logo_url ?? null} seed={site} size="lg" />
        <div className="min-w-0 flex-1">
          <p className="break-words text-lg font-sans-semibold text-ink">{facts?.name ?? site}</p>
          <p className="flex flex-wrap items-center gap-x-2 text-sm text-ink-muted">
            {site}
            <SocialLinks links={facts?.links} name={facts?.name ?? site} />
          </p>
        </div>
        {looking ? <Spinner label="Opening your website" /> : null}
      </div>
      {facts?.about ? (
        <p className="mt-3 animate-fade-up text-sm text-ink">{facts.about}</p>
      ) : looking ? (
        <div className="mt-4 grid gap-2">
          <Skeleton className="h-2.5 w-full" />
          <Skeleton className="h-2.5 w-2/3" />
        </div>
      ) : null}
      {extra.some(Boolean) ? (
        <p className="mt-2 text-xs text-ink-muted">{extra.filter(Boolean).join(" · ")}</p>
      ) : null}
      {note ? <p className="mt-3 text-sm text-ink-muted">{note}</p> : null}
    </section>
  );
}
