"use client";

import { useState } from "react";

import { LiveSteps } from "@/components/composed/progress/LiveSteps";
import { RowLink } from "@/components/composed/workspace/Claim";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { Provenance } from "@/components/ui/Provenance";
import { Skeleton } from "@/components/ui/Skeleton";
import { Tabs } from "@/components/ui/Tabs";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderBrief } from "@/lib/api-client/client";
import type { ProductRef } from "@/lib/data/founder";
import { useFounderBrief, type BriefState } from "@/lib/founder/brief";

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <Panel>
      <p className="text-sm text-ink-muted">{children}</p>
    </Panel>
  );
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
  if (state.phase === "loading") return <Skeleton className="h-48 rounded-card" />;
  if (state.phase === "running") {
    return (
      <LiveSteps
        title="Building your market brief"
        intro="From your customer search, our company data and what customers say on their own pages. About half a minute; you can leave this page."
        steps={state.steps}
        working
      />
    );
  }
  if (state.phase === "other") {
    return (
      <Panel>
        <p className="text-sm text-ink">
          Your market brief was built for {state.product}. Build one for this product; it then takes
          the place of that one.
        </p>
        <Button size="sm" className="mt-3" onClick={build}>
          Build the brief
        </Button>
      </Panel>
    );
  }
  if (state.phase === "none" || state.phase === "failed") {
    return (
      <Panel>
        <p className="text-sm text-ink">
          {state.phase === "failed"
            ? "The market brief did not finish. Try again in a moment."
            : "Build a market brief from your customer search: segments, the problems customers write about, partners, channels and buyers."}
        </p>
        <Button size="sm" className="mt-3" onClick={build}>
          Build the brief
        </Button>
      </Panel>
    );
  }
  if (!state.brief.searched) {
    return (
      <Empty>
        Run a customer search first: the brief is built from what it finds.{" "}
        <RowLink href="/companies">Open Companies</RowLink>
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
        <h2 className="text-base font-sans-semibold text-ink">Segments</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Your customers by type, from the latest search.
        </p>
        <ul className="mt-3 divide-y divide-line rounded-card border border-line bg-surface">
          {m.segments.map((s) => (
            <li key={s.name} className="flex items-center justify-between gap-3 p-4 text-sm">
              <span className="min-w-0 break-words font-sans-semibold text-ink">{s.name}</span>
              <span className="shrink-0 text-ink-muted">{s.count} found</span>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="text-base font-sans-semibold text-ink">Problems they talk about</h2>
        {m.problems.length ? (
          <ul className="mt-3 space-y-3">
            {m.problems.map((p) => (
              <li key={p.problem} className="rounded-card border border-line bg-surface p-4">
                <p className="font-sans-semibold text-ink">{p.problem}</p>
                <p className="mt-1 text-sm text-ink-muted">&ldquo;{p.quote}&rdquo;</p>
                <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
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
        <h2 className="text-base font-sans-semibold text-ink">Recent movement</h2>
        {m.movement.length ? (
          <ul className="mt-3 divide-y divide-line rounded-card border border-line bg-surface">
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
        <section className="rounded-card bg-surface-raised p-5">
          <h2 className="flex flex-wrap items-center gap-2 font-sans-semibold text-ink">
            IntroLee&apos;s read <Provenance kind="inferred" />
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
        No partners yet. We list the company behind a tool only when its whole name matches. Add
        what your product works with on <RowLink href="/product?tab=details">Your product</RowLink>.
      </Empty>
    );
  }
  return (
    <ul className="divide-y divide-line rounded-card border border-line bg-surface">
      {brief.partners.map((p) => (
        <li
          key={p.domain}
          className="flex flex-col gap-1 p-4 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-3"
        >
          <div className="min-w-0">
            <p className="font-sans-semibold text-ink">{p.name}</p>
            <p className="text-ink-muted">{p.why}</p>
            {p.url ? (
              <p className="mt-1 break-words text-ink-muted">
                {p.quote ? <>&quot;{p.quote}&quot; </> : null}
                <TextLink href={p.url} external>
                  See the page
                </TextLink>
              </p>
            ) : null}
          </div>
          <TextLink href={`https://${p.domain}`} external className="break-all sm:shrink-0">
            {p.domain}
          </TextLink>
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
        <h2 className="text-base font-sans-semibold text-ink">Where your customers were found</h2>
        <p className="mt-1 text-sm text-ink-muted">The channels that turned up the most of them.</p>
        <ul className="mt-3 divide-y divide-line rounded-card border border-line bg-surface">
          {g.channels.map((c) => (
            <li key={c.name} className="flex items-center justify-between gap-3 p-4 text-sm">
              <span className="min-w-0 break-words text-ink">{c.name}</span>
              <span className="text-ink-muted">{c.count}</span>
            </li>
          ))}
        </ul>
      </section>
      {g.topics.length ? (
        <section>
          <h2 className="flex flex-wrap items-center gap-2 text-base font-sans-semibold text-ink">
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
        <section className="rounded-card bg-surface-raised p-5">
          <h2 className="flex items-center gap-2 font-sans-semibold text-ink">
            A first test <Provenance kind="inferred" />
          </h2>
          <p className="mt-2 text-sm text-ink">{g.first_test}</p>
        </section>
      ) : null}
    </div>
  );
}

type Part = "market" | "partners";

const PARTS: { id: Part; label: string }[] = [
  { id: "market", label: "Market" },
  { id: "partners", label: "Partners and channels" },
];

export function MarketBrief({ target }: { target: ProductRef }) {
  const { state, build } = useFounderBrief(target);
  const [part, setPart] = useState<Part>("market");
  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          variant="underline"
          items={PARTS}
          activeId={part}
          phoneColumns={2}
          onChange={(id) => setPart(id as Part)}
        />
        {state.phase === "done" ? (
          <Button size="sm" variant="quiet" onClick={build}>
            Build again
          </Button>
        ) : null}
      </div>
      <BriefGate state={state} build={build}>
        {(brief) =>
          part === "market" ? (
            <Market brief={brief} />
          ) : (
            <div className="space-y-8">
              <Partners brief={brief} />
              <Gtm brief={brief} />
            </div>
          )
        }
      </BriefGate>
    </div>
  );
}
