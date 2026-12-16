"use client";

import { ComingSoon } from "@/components/composed/workspace/ComingSoon";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { TextLink } from "@/components/ui/TextLink";
import { Notice } from "@/components/ui/Notice";
import type { FounderRun } from "@/lib/api-client/client";
import { useFounderProduct, useFounderSearch } from "@/lib/data/founder";
import { listDate } from "@/lib/founder/customers";
import { isComplete, type FounderIntent } from "@/lib/founder/product";

interface NextStep {
  title: string;
  why: string;
  href: string;
  cta: string;
}

function nextStep(product: FounderIntent, run: FounderRun | null): NextStep {
  if (run?.status === "completed") {
    return {
      title: `${run.customers?.length ?? 0} possible customers for ${run.product.name}`,
      why: "Each one shows why it fits and how to reach it.",
      href: "/companies",
      cta: "See customers",
    };
  }
  if (run?.status === "pending" || run?.status === "running") {
    return {
      title: `Finding customers for ${run.product.name}`,
      why: "This takes about 2 to 3 minutes.",
      href: "/companies",
      cta: "See progress",
    };
  }
  if (!isComplete(product)) {
    return {
      title: "Describe your product",
      why: "Say what you sell and who could buy it. Every search uses it.",
      href: "/product",
      cta: "Open product",
    };
  }
  if (run) {
    return {
      title: "The search did not finish",
      why: run.error ?? "Something went wrong on our side.",
      href: "/companies",
      cta: "Try again",
    };
  }
  return {
    title: "Your product is ready",
    why: "Start a search to find your first customers.",
    href: "/companies",
    cta: "Find customers",
  };
}

// Shown until their backend exists.
const HELD = [
  {
    name: "Contacted, replies and demos",
    line: "Counts from your messages once they link to customers.",
  },
  { name: "Buyer replied", line: "A row here when a buyer writes back." },
  { name: "Competitor changed something", line: "A row here when a competitor changes its site." },
];

function TopCustomers({ run }: { run: FounderRun }) {
  const top = [...(run.customers ?? [])].sort((a, b) => a.rank - b.rank).slice(0, 3);
  if (top.length === 0) return null;
  return (
    <section>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <h2 className="font-serif text-xl text-ink">Your best customers so far</h2>
        <TextLink href="/companies">See all {run.customers?.length ?? 0}</TextLink>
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
                      {person.name}
                      {person.title ? (
                        <span className="text-ink-muted">, {person.title}</span>
                      ) : null}
                    </>
                  ) : (
                    <span className="text-ink-muted">Buyer not found</span>
                  )}
                </p>
              </div>
              <Button href="/companies" variant="quiet" size="sm" className="shrink-0">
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
  const customers = run?.status === "completed" ? (run.customers ?? []) : [];
  const counts = [
    { label: "Customers found", value: customers.length },
    { label: "Buyers named", value: customers.filter((c) => c.contact.person).length },
    { label: "Emails found", value: customers.filter((c) => c.contact.email?.value).length },
  ];
  return (
    <section className="rounded-md border border-line p-4">
      <h2 className="font-sans-semibold text-ink">Pipeline</h2>
      <dl className="mt-3 space-y-2 text-sm">
        {counts.map((count) => (
          <div key={count.label} className="flex justify-between gap-3">
            <dt className="text-ink-muted">{count.label}</dt>
            <dd className="tabular-nums text-ink">{count.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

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
    <section>
      <h2 className="font-serif text-xl text-ink">Recent activity</h2>
      <div className="mt-3 overflow-x-auto rounded-md border border-line">
        <table className="w-full text-left text-sm">
          <thead className="text-2xs uppercase tracking-wide text-ink-muted">
            <tr>
              <th className="px-4 py-2 font-sans-medium">When</th>
              <th className="px-4 py-2 font-sans-medium">What</th>
              <th className="px-4 py-2 font-sans-medium">Source</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={row.what}>
                <td className="whitespace-nowrap px-4 py-3 text-ink-muted">{listDate(row.when)}</td>
                <td className="px-4 py-3 text-ink">{row.what}</td>
                <td className="px-4 py-3 text-ink-muted">Your search</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** The founder's Home: next step, best customers, recent activity, and the pipeline beside them. */
export function FounderToday({ goalId }: { goalId: string }) {
  const product = useFounderProduct(goalId);
  const search = useFounderSearch(goalId);
  if (product.status === "error" || search.status === "error") {
    return <Notice boxed>Could not load your search. Refresh to try again.</Notice>;
  }
  if (product.status !== "ready" || search.status !== "ready") {
    return <p className="text-sm text-ink-muted">Loading.</p>;
  }
  const run = search.data;
  const done = run?.status === "completed" && (run.customers?.length ?? 0) > 0;
  const next = nextStep(product.data, run);
  const noWebsite = isComplete(product.data) && !product.data.product?.website;
  return (
    <>
      <div className="min-w-0 space-y-6">
        {done && run ? (
          <TopCustomers run={run} />
        ) : (
          <div className="flex h-fit items-center justify-between gap-4 rounded-md border border-line p-4">
            <div className="min-w-0 flex-1">
              <p className="font-sans-semibold text-ink">{next.title}</p>
              <p className="mt-1 text-sm text-ink-muted">{next.why}</p>
            </div>
            <Button href={next.href} variant="quiet" size="sm" className="shrink-0">
              {next.cta}
            </Button>
          </div>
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
        <Pipeline run={run} />
        <ComingSoon items={HELD} />
      </aside>
    </>
  );
}
