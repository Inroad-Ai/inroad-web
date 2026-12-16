"use client";

import { useState } from "react";

import { FilterChip } from "@/components/composed/journeys/company/parts";
import { LiveSteps } from "@/components/composed/progress/LiveSteps";
import { EmptyBlock } from "@/components/composed/screen/Screen";
import { RowLink } from "@/components/composed/workspace/Claim";
import { ComingSoon } from "@/components/composed/workspace/ComingSoon";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Provenance } from "@/components/ui/Provenance";
import { Tabs } from "@/components/ui/Tabs";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderBrief, FounderCustomer } from "@/lib/api-client/client";
import { useFounderBrief, type BriefState } from "@/lib/founder/brief";
import { waysToReach } from "@/lib/founder/customers";

import { OutLink } from "./OutLink";
import { SearchGate } from "./SearchGate";

const READY = [
  { name: "Your product", line: "What you sell and who could buy it.", href: "/product" },
  { name: "Customers", line: "Who could buy it, with proof.", href: "/companies" },
  { name: "Competitors", line: "Who sells something similar.", href: "/companies/competitors" },
];

const VIEWS = [
  { id: "market", label: "Market" },
  { id: "partners", label: "Partnerships" },
  { id: "gtm", label: "Go to market" },
] as const;

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-md border border-line p-4 text-sm text-ink-muted">{children}</p>;
}

/** Loading, the first build, a failure, or a brief from before the customer search. */
function BriefGate({
  state,
  build,
  children,
}: {
  state: BriefState;
  build: () => void;
  children: (brief: FounderBrief) => React.ReactNode;
}) {
  if (state.phase === "loading") return <p className="text-sm text-ink-muted">Loading.</p>;
  if (state.phase === "running") {
    return (
      <LiveSteps
        title="Building your market brief"
        intro="From your customer search, our company data and what customers say on their own pages. About half a minute; you can leave this page."
        steps={state.steps}
      />
    );
  }
  if (state.phase === "none" || state.phase === "failed") {
    return (
      <div className="rounded-md border border-line p-4">
        <p className="text-sm text-ink">
          {state.phase === "failed"
            ? "The market brief did not finish. Try again in a moment."
            : "Build a market brief from your customer search: segments, the problems customers write about, partners, channels and buyers."}
        </p>
        <Button size="sm" className="mt-3" onClick={build}>
          Build the brief
        </Button>
      </div>
    );
  }
  if (!state.brief.searched) {
    return (
      <Empty>
        Run a customer search first: the brief is built from what it finds.{" "}
        <RowLink href="/companies">Open Customers</RowLink>
      </Empty>
    );
  }
  return <>{children(state.brief)}</>;
}

function Market({ brief }: { brief: FounderBrief }) {
  const m = brief.market;
  return (
    <div className="space-y-8">
      <section>
        <h2 className="font-serif text-xl text-ink">Segments</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Your customers by type, from the latest search.
        </p>
        <ul className="mt-3 divide-y divide-line rounded-md border border-line">
          {m.segments.map((s) => (
            <li key={s.name} className="flex items-center justify-between gap-3 p-4 text-sm">
              <span className="font-sans-semibold text-ink">{s.name}</span>
              <span className="text-ink-muted">{s.count} found</span>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="font-serif text-xl text-ink">Problems they talk about</h2>
        {m.problems.length ? (
          <ul className="mt-3 space-y-3">
            {m.problems.map((p) => (
              <li key={p.problem} className="rounded-md border border-line p-4">
                <p className="font-sans-semibold text-ink">{p.problem}</p>
                <p className="mt-1 text-sm text-ink-muted">&ldquo;{p.quote}&rdquo;</p>
                <p className="mt-1 flex items-center gap-2 text-xs text-ink-muted">
                  <Provenance kind="public" />
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className="underline">
                    Where it says so
                  </a>
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-3">
            <Empty>
              None of your customers&apos; own pages named a problem in their words yet.
            </Empty>
          </div>
        )}
      </section>
      <section>
        <h2 className="font-serif text-xl text-ink">Recent movement</h2>
        {m.movement.length ? (
          <ul className="mt-3 divide-y divide-line rounded-md border border-line">
            {m.movement.map((x) => (
              <li key={`${x.company}-${x.date}`} className="p-4 text-sm">
                <p className="text-ink">
                  {x.company}: {x.text}
                  {x.amount_usd ? `, $${x.amount_usd.toLocaleString()}` : ""}
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  {x.date}
                  {x.url ? (
                    <>
                      {" "}
                      <a
                        href={x.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline"
                      >
                        Source
                      </a>
                    </>
                  ) : null}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-3">
            <Empty>No funding news for your customers or competitors in our data yet.</Empty>
          </div>
        )}
      </section>
      {m.read ? (
        <section className="rounded-md bg-surface-raised p-4">
          <h2 className="flex flex-wrap items-center gap-2 font-sans-semibold text-ink">
            Inroad&apos;s read <Provenance kind="inferred" />
          </h2>
          <p className="mt-2 text-sm text-ink">{m.read}</p>
          <p className="mt-1 text-xs text-ink-muted">A read of the proof above, not a fact.</p>
        </section>
      ) : null}
    </div>
  );
}

function Partners({ brief }: { brief: FounderBrief }) {
  if (!brief.partners.length) {
    return (
      <Empty>
        No companies in our data work with the tools your product lists. Add what it works with on{" "}
        <RowLink href="/product">Your product</RowLink>.
      </Empty>
    );
  }
  return (
    <ul className="divide-y divide-line rounded-md border border-line">
      {brief.partners.map((p) => (
        <li key={p.domain} className="flex items-center justify-between gap-3 p-4 text-sm">
          <div>
            <p className="font-sans-semibold text-ink">{p.name}</p>
            <p className="text-ink-muted">{p.why}</p>
          </div>
          <a
            href={`https://${p.domain}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink underline underline-offset-4"
          >
            {p.domain}
          </a>
        </li>
      ))}
    </ul>
  );
}

function Gtm({ brief }: { brief: FounderBrief }) {
  const g = brief.gtm;
  return (
    <div className="space-y-8">
      <section>
        <h2 className="font-serif text-xl text-ink">Where your customers were found</h2>
        <p className="mt-1 text-sm text-ink-muted">The channels that turned up the most of them.</p>
        <ul className="mt-3 divide-y divide-line rounded-md border border-line">
          {g.channels.map((c) => (
            <li key={c.name} className="flex items-center justify-between p-4 text-sm">
              <span className="text-ink">{c.name}</span>
              <span className="text-ink-muted">{c.count}</span>
            </li>
          ))}
        </ul>
      </section>
      {g.topics.length ? (
        <section>
          <h2 className="flex items-center gap-2 font-serif text-xl text-ink">
            Topics to write about <Provenance kind="inferred" />
          </h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink">
            {g.topics.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
      ) : null}
      {g.first_test ? (
        <section className="rounded-md bg-surface-raised p-4">
          <h2 className="flex items-center gap-2 font-sans-semibold text-ink">
            A first test <Provenance kind="inferred" />
          </h2>
          <p className="mt-2 text-sm text-ink">{g.first_test}</p>
        </section>
      ) : null}
    </div>
  );
}

export function LiveResearchPage() {
  const { state, build } = useFounderBrief();
  const [view, setView] = useState<(typeof VIEWS)[number]["id"]>("market");
  return (
    <div className="max-w-3xl space-y-6">
      <PageTitle title="Discover" sub="Your market, partners and how to reach buyers." />
      <ul className="divide-y divide-line rounded-md border border-line">
        {READY.map((item) => (
          <li key={item.href} className="flex items-center justify-between gap-4 p-4">
            <div>
              <p className="font-sans-semibold text-ink">{item.name}</p>
              <p className="text-sm text-ink-muted">{item.line}</p>
            </div>
            <RowLink href={item.href}>Open</RowLink>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-2">
        {VIEWS.map((v) => (
          <FilterChip key={v.id} active={view === v.id} onClick={() => setView(v.id)}>
            {v.label}
          </FilterChip>
        ))}
        {state.phase === "done" ? (
          <Button size="sm" variant="quiet" onClick={build}>
            Build again
          </Button>
        ) : null}
      </div>
      <BriefGate state={state} build={build}>
        {(brief) =>
          view === "market" ? (
            <Market brief={brief} />
          ) : view === "partners" ? (
            <Partners brief={brief} />
          ) : (
            <Gtm brief={brief} />
          )
        }
      </BriefGate>
    </div>
  );
}

const PEOPLE_TABS = [
  { id: "buyers", label: "Buyers" },
  { id: "investors", label: "Investors" },
  { id: "founders", label: "Similar founders" },
  { id: "advisors", label: "Advisors" },
  { id: "cofounders", label: "Co-founders" },
];

const PEOPLE_HELD: Record<string, { name: string; line: string }[]> = {
  founders: [{ name: "Similar founders", line: "Founders who sell to the same kind of customer." }],
  advisors: [{ name: "Advisors", line: "Experts in your market." }],
  cofounders: [
    { name: "Co-founders", line: "People with the skills you are missing." },
    { name: "Request an introduction", line: "The other person accepts or declines." },
  ],
};

function Buyers({ customers }: { customers: FounderCustomer[] }) {
  const named = [...customers]
    .sort((a, b) => a.rank - b.rank)
    .filter((customer) => customer.contact.person);
  if (named.length === 0) {
    return (
      <EmptyBlock title="No buyers named yet">
        The latest search did not name a person at any customer.{" "}
        <TextLink href="/companies">See your customers</TextLink>
      </EmptyBlock>
    );
  }
  return (
    <ul className="divide-y divide-line rounded-md border border-line">
      {named.map((customer) => {
        const person = customer.contact.person!;
        const best = waysToReach(customer)[0];
        return (
          <li key={customer.rank} className="flex items-start gap-3 p-4">
            <Avatar name={person.name} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="font-sans-semibold text-ink">
                <OutLink href={person.source_url}>{person.name}</OutLink>
              </p>
              <p className="text-sm text-ink-muted">
                {person.title ? `${person.title}, ` : ""}
                <OutLink href={customer.url}>{customer.name}</OutLink>
              </p>
              <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{customer.why}</p>
              <p className="mt-1 break-words text-sm text-ink">
                {best ? (
                  <a href={best.href} className="underline underline-offset-4">
                    {best.text}
                  </a>
                ) : (
                  <span className="text-ink-muted">No way to reach them found</span>
                )}
                {best?.note ? (
                  <span className="ml-2 text-xs text-ink-muted">{best.note}</span>
                ) : null}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Investors() {
  const { state, build } = useFounderBrief();
  return (
    <BriefGate state={state} build={build}>
      {(brief) => (
        <section>
          <p className="text-sm text-ink-muted">
            Investors whose portfolio lists one of your competitors.
          </p>
          {brief.people.investors.length ? (
            <ul className="mt-3 divide-y divide-line rounded-md border border-line">
              {brief.people.investors.map((i) => (
                <li key={i.name} className="p-4 text-sm">
                  <p className="font-sans-semibold text-ink">{i.name}</p>
                  <p className="text-ink-muted">Backs {i.backs.join(", ")}</p>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-3">
              <Empty>No investor in our data lists your competitors yet.</Empty>
            </div>
          )}
        </section>
      )}
    </BriefGate>
  );
}

export function LivePeoplePage() {
  const [tab, setTab] = useState(PEOPLE_TABS[0].id);
  const label = PEOPLE_TABS.find((item) => item.id === tab)?.label ?? "";
  return (
    <SearchGate title="People">
      {({ run }) => (
        <div className="max-w-3xl space-y-5">
          <PageTitle title="People" sub={`The people to talk to about ${run.product.name}.`} />
          <Tabs variant="underline" activeId={tab} onChange={setTab} items={PEOPLE_TABS} />
          {tab === "buyers" ? (
            <Buyers customers={run.customers ?? []} />
          ) : tab === "investors" ? (
            <Investors />
          ) : (
            <ComingSoon title={`${label}: coming soon`} items={PEOPLE_HELD[tab] ?? []} />
          )}
        </div>
      )}
    </SearchGate>
  );
}
