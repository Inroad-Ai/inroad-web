"use client";

import { useState } from "react";

import { countryName } from "@/components/composed/journeys/founder/live/CountryPicker";
import { LoadingRows } from "@/components/composed/journeys/founder/live/GoalGate";
import { useStartSearch } from "@/components/composed/journeys/founder/live/SearchGate";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import { Spinner } from "@/components/ui/Spinner";
import {
  saveFounderProduct,
  useFounderProduct,
  useFounderSearch,
  useProductRead,
  type ProductRef,
} from "@/lib/data/founder";
import { stopFounderSearch, useAction } from "@/lib/data/founder-search-controls";
import type { FounderCustomer, FounderRun } from "@/lib/api-client/client";
import { companyKey, leftOut } from "@/lib/founder/customers";
import { inOrder, isSearching, liveCustomerHref, sameOrder, steadyOrder } from "@/lib/founder/live";
import type { FounderIntent } from "@/lib/founder/product";
import { searchSteps, type SearchEvent } from "@/lib/founder/progress";
import {
  FEW_RESULTS,
  fewText,
  knownRows,
  noneTitle,
  placeNames,
  resultsTitle,
  siteNotes,
  withoutHidden,
} from "@/lib/founder/results";
import { isStopped } from "@/lib/founder/search-controls";

import { CompaniesSoFar } from "./CompaniesSoFar";
import { EndNotice } from "./EndNotice";
import { FirstEmail } from "./FirstEmail";
import { SiteAsBuyer } from "./SiteAsBuyer";
import { TellMe } from "./TellMe";
import { WhatWeDo } from "./WhatWeDo";
import { WhatWeKnow } from "./WhatWeKnow";

function Results({
  target,
  run,
  intent,
  onLeave,
}: {
  target: ProductRef;
  run: FounderRun;
  intent: FounderIntent;
  /** Set in setup, where there is a way on to the rest of the app. */
  onLeave?: () => void;
}) {
  const read = useProductRead(target);
  const { start, busy, error } = useStartSearch(target);
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());
  const [onScreen, setOnScreen] = useState<string[]>([]);
  const [widening, setWidening] = useState(false);
  const [widenError, setWidenError] = useState<string | null>(null);

  const stop = useAction();
  const searching = isSearching(run);
  const stopped = isStopped(run);
  const failed = run.status === "failed";
  const ranked = [...(run.customers ?? [])].sort((a, b) => a.rank - b.rank);
  const steady = searching ? steadyOrder(onScreen, ranked) : null;
  // Remembered between polls, so rows already on screen keep their places as new ones arrive.
  if (steady && !sameOrder(steady, onScreen)) setOnScreen(steady);
  const customers = steady ? inOrder(ranked, steady, companyKey) : ranked;
  const shown = withoutHidden(customers, hidden);
  const steps = searchSteps(run.progress as SearchEvent[] | undefined);
  const current = [...steps].reverse().find((step) => step.state === "running");
  const found = read.status === "ready" ? (read.data?.product ?? null) : undefined;
  const place = placeNames(intent, countryName);
  const done = !searching && !failed && !stopped;
  const canWiden =
    intent.where !== null &&
    intent.where.scope !== "worldwide" &&
    !intent.customer_types.some((type) => type.kind === "place");
  const hrefOf = (customer: FounderCustomer) => liveCustomerHref(run, customer, searching);

  async function lookAnywhere() {
    setWidening(true);
    setWidenError(null);
    try {
      await saveFounderProduct(target, {
        ...intent,
        where: { scope: "worldwide", countries: [], cities: [] },
      });
      await start();
    } catch (caught) {
      setWidenError(caught instanceof Error ? caught.message : "That did not work. Try again.");
    } finally {
      setWidening(false);
    }
  }

  const change = (
    <>
      {canWiden ? (
        <Button size="sm" loading={widening || busy} onClick={() => void lookAnywhere()}>
          Look anywhere
        </Button>
      ) : null}
      <Button size="sm" variant="quiet" href="/product">
        {done && !ranked.length ? "Change my request" : "Change who we look for"}
      </Button>
    </>
  );

  return (
    <div className="grid grid-cols-1 gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-balance break-words text-2xl font-sans-semibold text-ink">
            {resultsTitle(run.product.name, searching || failed, customers.length)}
          </h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-ink-muted">
            {searching ? <Spinner /> : null}
            <span role="status">
              {searching
                ? (current?.label ?? "Starting the search")
                : stopped
                  ? "Search stopped. We kept what we found."
                  : "Search finished"}
            </span>
          </p>
          {searching ? (
            <p className="mt-1 text-sm text-ink-muted">
              This takes about 2 to 3 minutes. You can leave this page and come back.
            </p>
          ) : null}
        </div>
        {searching ? (
          <Button
            size="sm"
            variant="quiet"
            icon={<Ic n="stop" />}
            className="max-sm:min-h-11"
            loading={stop.busy}
            onClick={() => void stop.run(() => stopFounderSearch(target, run.run_id))}
          >
            Stop
          </Button>
        ) : null}
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <div className="grid min-w-0 gap-4">
          <WhatWeDo steps={steps} running={searching} />
          <WhatWeKnow
            name={run.product.name}
            rows={knownRows(intent, countryName, found)}
            reading={searching && !intent.product}
          />
        </div>
        <div className="grid min-w-0 gap-4">
          <SiteAsBuyer
            notes={found ? siteNotes(found) : null}
            buyers={intent.customer_types}
            hidden={hidden}
            onToggle={(id) =>
              setHidden((now) => {
                const next = new Set(now);
                if (!next.delete(id)) next.add(id);
                return next;
              })
            }
          />
          {run.notes?.length ? (
            <ul className="space-y-1 rounded-card bg-surface-raised px-4 py-3 text-sm text-ink">
              {run.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          ) : null}
          {failed ? (
            <EndNotice
              title="The search did not finish"
              actions={
                <Button size="sm" loading={busy} onClick={() => void start()}>
                  Try again
                </Button>
              }
            >
              {run.error ?? "Something went wrong on our side."}
            </EndNotice>
          ) : null}
          {stopped && customers.length === 0 ? (
            <EndNotice
              title="You stopped this search"
              actions={
                <Button size="sm" loading={busy} onClick={() => void start()}>
                  Search again
                </Button>
              }
            >
              It had not found a company yet.
            </EndNotice>
          ) : done && customers.length === 0 ? (
            <EndNotice
              title={noneTitle(place)}
              actions={
                <>
                  {change}
                  <TellMe target={target} />
                </>
              }
            >
              {run.stats?.candidates ? (
                <p>{`We looked at ${run.stats.candidates} names.`}</p>
              ) : null}
              <p className="mt-1">Pick one change.</p>
              {leftOut(run).length ? (
                <p className="mt-1">
                  {`Left out: ${leftOut(run)
                    .map(({ reason, count }) => `${count} ${reason}`)
                    .join(", ")}.`}
                </p>
              ) : null}
            </EndNotice>
          ) : (
            <CompaniesSoFar
              customers={shown}
              searching={searching}
              hrefOf={hrefOf}
              action={
                <Button size="sm" variant="quiet" href="/product" icon={<Ic n="filter" />}>
                  Change who we look for
                </Button>
              }
              footer={
                done && customers.length <= FEW_RESULTS ? (
                  <EndNotice
                    title={`Only ${customers.length} ${
                      customers.length === 1 ? "company fits" : "companies fit"
                    } exactly`}
                    actions={
                      <>
                        {change}
                        {onLeave ? (
                          <Button size="sm" variant="ghost" onClick={onLeave}>
                            {customers.length === 1
                              ? "Keep this one"
                              : `Keep these ${customers.length}`}
                          </Button>
                        ) : null}
                      </>
                    }
                  >
                    {fewText(place, canWiden)}
                  </EndNotice>
                ) : undefined
              }
            />
          )}
          {error || widenError || stop.error ? (
            <Notice boxed>{error ?? widenError ?? stop.error}</Notice>
          ) : null}
        </div>
      </div>

      <FirstEmail
        target={target}
        runId={run.run_id}
        customers={shown}
        searching={searching}
        onLeave={onLeave}
      />
    </div>
  );
}

/** A search as it runs and what it found: the "See results" screen. */
export function SearchResults({ target, onLeave }: { target: ProductRef; onLeave?: () => void }) {
  const product = useFounderProduct(target);
  const search = useFounderSearch(target);
  if (product.status === "error" || search.status === "error") {
    return (
      <ErrorBlock
        what="your search"
        onRetry={() => {
          product.reload();
          search.reload();
        }}
      />
    );
  }
  if (product.status !== "ready" || search.status !== "ready" || !search.data) {
    return <LoadingRows label="Starting your search" />;
  }
  return (
    <Results
      key={search.data.run_id}
      target={target}
      run={search.data}
      intent={product.data}
      onLeave={onLeave}
    />
  );
}
