"use client";

import type { ReactNode } from "react";

import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { TextLink } from "@/components/ui/TextLink";
import { DataTable } from "@/components/ui/DataTable";
import { Panel } from "@/components/ui/Panel";
import { StatStrip } from "@/components/ui/StatStrip";
import { Notice } from "@/components/ui/Notice";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import type { FounderRun } from "@/lib/api-client/client";
import {
  useFirstSearch,
  useFounderProduct,
  useFounderSearch,
  useProductChoice,
  type FirstSearch,
  type ProductRef,
} from "@/lib/data/founder";
import { customerHref, listDate } from "@/lib/founder/customers";
import { bestCustomers, homeCard } from "@/lib/founder/home";
import { isComplete, type FounderIntent, missingWords } from "@/lib/founder/product";

import { SearchAgain } from "./SearchAgain";
import { Searching, useStartSearch } from "./SearchGate";

interface NextStep {
  title: string;
  why: string;
  href: string;
  cta: string;
}

function siteStep(first: FirstSearch): NextStep | null {
  switch (first.phase) {
    case "reading":
      return {
        title: "Getting your first search ready",
        why: "It starts by itself in about a minute.",
        href: "/product",
        cta: "See product",
      };
    case "starting":
      return {
        title: "Starting your first search",
        why: "Your product is filled in from your site.",
        href: "/product",
        cta: "See product",
      };
    case "missing": {
      const missing = missingWords(first.errors);
      const one = missing.length === 1;
      return {
        title: `${one ? "One thing is" : `${missing.length} things are`} missing before we search`,
        why: `Your site did not give us ${missing.join(", ")}. Add ${one ? "it" : "them"} and we start.`,
        href: "/product",
        cta: one ? "Add it" : "Add them",
      };
    }
    case "unread":
      return {
        title: "We could not read your site",
        why: first.error ?? "Answer a few short questions instead, and we start the search.",
        href: "/product",
        cta: "Answer them",
      };
    default:
      return null;
  }
}

function productStep(): NextStep {
  return {
    title: "Describe your product",
    why: "Say what you sell and who could buy it. Every search uses it.",
    href: "/product",
    cta: "Open product",
  };
}

function Card({
  title,
  why,
  action,
  error,
}: {
  title: string;
  why: string;
  action: ReactNode;
  error?: string | null;
}) {
  return (
    <>
      <div className="flex h-fit flex-wrap items-center justify-between gap-4 rounded-md border border-line p-4">
        <div className="min-w-0 flex-1">
          <p className="font-sans-semibold text-ink">{title}</p>
          <p className="mt-1 text-sm text-ink-muted">{why}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">{action}</div>
      </div>
      {error ? <Notice boxed>{error}</Notice> : null}
    </>
  );
}

function StartCard({
  target,
  run,
  runError,
}: {
  target: ProductRef;
  run: FounderRun | null;
  runError?: string | null;
}) {
  const { start, busy, error } = useStartSearch(target);
  return (
    <Card
      title={run ? "The search did not finish" : "Your product is ready"}
      why={
        run
          ? (runError ?? "Something went wrong on our side.")
          : "Start a search to find your first customers."
      }
      action={
        <Button variant="quiet" size="sm" loading={busy} onClick={() => void start()}>
          {run ? "Try again" : "Find customers"}
        </Button>
      }
      error={error}
    />
  );
}

function NoCustomers({ target }: { target: ProductRef }) {
  return (
    <Card
      title="No customers found this time"
      why="Try again, or tell us more about who buys your product."
      action={
        <>
          <SearchAgain target={target} />
          <Button href="/product" variant="quiet" size="sm">
            Edit product
          </Button>
        </>
      }
    />
  );
}

function TopCustomers({ run, target }: { run: FounderRun; target: ProductRef }) {
  const top = bestCustomers(run.customers ?? [], 3);
  if (top.length === 0) return null;
  return (
    <section>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <h2 className="text-base font-sans-semibold text-ink">Your best customers so far</h2>
        <div className="flex items-center gap-3">
          <TextLink href="/companies">See all {run.customers?.length ?? 0}</TextLink>
          <SearchAgain target={target} />
        </div>
      </div>
      <ol className="divide-y divide-line rounded-md border border-line">
        {top.map((customer) => {
          const person = customer.contact.person;
          return (
            <li key={customer.rank} className="flex items-start justify-between gap-4 p-4">
              <div className="min-w-0 flex-1">
                <p className="font-sans-semibold text-ink">{customer.name}</p>
                <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{customer.why}</p>
                <p className="mt-2 flex items-center gap-2 text-sm text-ink">
                  {person ? (
                    <>
                      <Avatar name={person.name} size="xs" />
                      <span className="min-w-0">
                        {person.name}
                        {person.title ? (
                          <span className="text-ink-muted">, {person.title}</span>
                        ) : null}
                      </span>
                    </>
                  ) : (
                    <span className="text-ink-muted">Nobody found yet</span>
                  )}
                </p>
              </div>
              <Button
                href={customerHref(run.run_id, customer.rank)}
                variant="quiet"
                size="sm"
                className="shrink-0"
              >
                Open
              </Button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Pipeline({ run }: { run: FounderRun | null }) {
  if (run?.status !== "completed") return null;
  const customers = run.customers ?? [];
  return (
    <StatStrip
      items={[
        { label: "Customers found", value: customers.length },
        { label: "Buyers named", value: customers.filter((c) => c.contact.person).length },
        { label: "Emails found", value: customers.filter((c) => c.contact.email?.value).length },
      ]}
    />
  );
}

const ACTIVITY_COLUMNS = [
  { key: "when", label: "When" },
  { key: "what", label: "What" },
];

function RecentActivity({ run }: { run: FounderRun | null }) {
  if (!run) return null;
  const rows = [
    run.finished_at && run.status === "completed"
      ? {
          when: run.finished_at,
          what: `Search finished with ${run.customers?.length ?? 0} customers`,
        }
      : null,
    run.finished_at && run.status === "failed"
      ? { when: run.finished_at, what: "Search did not finish" }
      : null,
    { when: run.created_at, what: `Search started for ${run.product.name}` },
  ].filter((row): row is { when: string; what: string } => row !== null);
  return (
    <Panel title="Recent activity">
      <DataTable
        columns={ACTIVITY_COLUMNS}
        rows={rows.map((row) => ({
          id: row.what,
          cells: {
            when: <span className="whitespace-nowrap text-ink-muted">{listDate(row.when)}</span>,
            what: <span className="text-ink">{row.what}</span>,
          },
        }))}
      />
    </Panel>
  );
}

/** Home for the product on screen; a goal saved before any product asks for one. */
export function FounderHome({
  goalId,
  lead,
  side,
}: {
  goalId: string;
  lead?: ReactNode;
  side?: ReactNode;
}) {
  const { list, current } = useProductChoice(goalId);
  if (list.status === "error") {
    return <ErrorBlock what="your products" message={list.message} onRetry={list.reload} />;
  }
  if (list.status !== "ready") return <p className="text-sm text-ink-muted">Loading.</p>;
  if (!current) {
    return (
      <div className="min-w-0 space-y-6">
        {lead}
        <div className="flex h-fit items-center justify-between gap-4 rounded-md border border-line p-4">
          <div className="min-w-0 flex-1">
            <p className="font-sans-semibold text-ink">Add your product</p>
            <p className="mt-1 text-sm text-ink-muted">
              Customers and competitors are found for one product at a time.
            </p>
          </div>
          <Button href="/product/new" variant="quiet" size="sm" className="shrink-0">
            Add a product
          </Button>
        </div>
      </div>
    );
  }
  return (
    <FounderToday
      key={current.id}
      target={{ goalId, productId: current.id }}
      lead={lead}
      side={side}
    />
  );
}

/** The founder's Home: next step, best customers, recent activity, and the pipeline beside them. */
export function FounderToday({
  target,
  lead,
  side,
}: {
  target: ProductRef;
  lead?: ReactNode;
  side?: ReactNode;
}) {
  const product = useFounderProduct(target);
  const search = useFounderSearch(target);
  const first = useFirstSearch(target);
  if (product.status === "error" || search.status === "error") {
    const failed = product.status === "error" ? product : search;
    return (
      <ErrorBlock
        what="your search"
        message={failed.status === "error" ? failed.message : undefined}
        onRetry={() => {
          product.reload();
          search.reload();
        }}
      />
    );
  }
  if (product.status !== "ready" || search.status !== "ready") {
    return <p className="text-sm text-ink-muted">Loading.</p>;
  }
  const run = search.data;
  const site = !run ? siteStep(first) : null;
  const card = homeCard(product.data, run, site !== null);
  const step = site ?? productStep();
  const noWebsite = isComplete(product.data) && !product.data.product?.website;
  return (
    <>
      <div className="min-w-0 space-y-6">
        {lead}
        {card === "customers" && run ? (
          <TopCustomers run={run} target={target} />
        ) : card === "empty" ? (
          <NoCustomers target={target} />
        ) : card === "searching" && run ? (
          <Searching run={run} />
        ) : card === "failed" || card === "ready" ? (
          <StartCard target={target} run={run} runError={run?.error} />
        ) : (
          <Card
            title={step.title}
            why={step.why}
            action={
              <Button href={step.href} variant="quiet" size="sm">
                {step.cta}
              </Button>
            }
          />
        )}
        {noWebsite ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-surface-raised px-4 py-3">
            <p className="text-sm text-ink">
              Add your product URL so buyers can check what you sell.
            </p>
            <Button href="/product" variant="quiet" size="xs">
              Add it
            </Button>
          </div>
        ) : null}
        <RecentActivity run={run} />
      </div>
      <aside className="h-fit space-y-5">
        {side}
        <Pipeline run={run} />
      </aside>
    </>
  );
}
