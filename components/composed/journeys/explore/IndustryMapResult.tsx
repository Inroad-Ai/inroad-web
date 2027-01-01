"use client";

import type { ReactNode } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { Panel } from "@/components/ui/Panel";
import { Provenance } from "@/components/ui/Provenance";
import { TextLink } from "@/components/ui/TextLink";
import { usePagination } from "@/hooks/usePagination";
import type { IndustryMap } from "@/lib/api-client/client";
import { counted } from "@/lib/explore/lists";
import { ROWS_PAGE } from "@/lib/list-page";
import { safeHref } from "@/lib/safe-href";

function Row({ label, value }: { label: ReactNode; value?: ReactNode }) {
  return (
    <li className="flex flex-wrap justify-between gap-x-3 gap-y-1 border-t border-line py-2.5 text-sm first:border-t-0">
      <span className="min-w-0 break-words text-ink">{label}</span>
      {value ? <span className="text-ink-muted">{value}</span> : null}
    </li>
  );
}

function Later({ children }: { children: ReactNode }) {
  return <p className="text-sm text-ink-muted">{children}</p>;
}

/** What our own data holds on an industry: its companies and news. */
export function IndustryMapMain({ map }: { map: IndustryMap }) {
  const pages = usePagination(map.companies, ROWS_PAGE);
  return (
    <>
      {map.primer ? (
        <Panel tone="soft">
          <h2 className="flex flex-wrap items-center gap-2 font-sans-semibold text-ink">
            IntroLee&apos;s read <Provenance kind="inferred" />
          </h2>
          <p className="mt-2 text-sm text-ink">{map.primer}</p>
          <p className="mt-1 text-xs text-ink-muted">
            Written from the lists on this page only. A read, not a fact.
          </p>
        </Panel>
      ) : null}
      <Panel title="Companies">
        <ul>
          {pages.pageItems.map((c) => {
            const site = safeHref(`https://${c.domain}`);
            return (
              <Row
                key={c.domain}
                label={
                  site ? (
                    <TextLink href={site} external>
                      {c.name}
                    </TextLink>
                  ) : (
                    c.name
                  )
                }
                value={[
                  c.country,
                  c.open_jobs ? counted(c.open_jobs, "open role", "open roles") : null,
                ]
                  .filter(Boolean)
                  .join(", ")}
              />
            );
          })}
        </ul>
        <Pagination {...pages} onChange={pages.setPage} />
      </Panel>
      <Panel title="Funding news">
        {map.movement.length ? (
          <ul>
            {map.movement.map((m) => (
              <Row
                key={`${m.company}-${m.date}`}
                label={`${m.company}: ${m.text}${m.amount_usd ? `, $${m.amount_usd.toLocaleString("en-US")}` : ""}`}
                value={m.date}
              />
            ))}
          </ul>
        ) : (
          <Later>No funding news for these companies in our data yet.</Later>
        )}
      </Panel>
    </>
  );
}

/** What the industry is made of, beside its companies. */
export function IndustryMapSide({ map }: { map: IndustryMap }) {
  return (
    <>
      <Panel title="Kinds of company">
        <ul>
          {map.sub_areas.map((s) => (
            <Row key={s.name} label={s.name} value={counted(s.count, "company", "companies")} />
          ))}
        </ul>
      </Panel>
      <Panel title="Roles they hire for">
        {map.roles.length ? (
          <ul>
            {map.roles.map((r) => (
              <Row key={r.title} label={r.title} value={`${r.count} open`} />
            ))}
          </ul>
        ) : (
          <Later>No open roles in our data right now.</Later>
        )}
      </Panel>
      {map.investors.length ? (
        <Panel title="Investors">
          <ul>
            {map.investors.map((i) => (
              <Row
                key={i.name}
                label={
                  <>
                    <span className="font-sans-semibold">{i.name}</span>
                    <span className="text-ink-muted"> backs {i.backs.join(", ")}</span>
                  </>
                }
              />
            ))}
          </ul>
        </Panel>
      ) : null}
    </>
  );
}

export function NothingHeld({ industry }: { industry: string }) {
  return (
    <EmptyBlock
      title={`Try a broader word than "${industry}"`}
      action={
        <Button href="/explore" variant="quiet" size="sm">
          Search for it in Explore
        </Button>
      }
    >
      Use the product or the kind of company. Or search for it in Explore and IntroLee prepares it.
    </EmptyBlock>
  );
}
