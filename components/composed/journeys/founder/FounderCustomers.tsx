"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Claim } from "@/components/composed/workspace/Claim";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { BulkBar } from "@/components/composed/workspace/BulkBar";
import { useProjects } from "@/components/composed/journeys/projects/useProjects";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { useSelection } from "@/hooks/useSelection";
import { Provenance } from "@/components/ui/Provenance";
import { dataSource } from "@/lib/data/flags";
import { companyById } from "@/lib/workspace/fixtures";
import {
  CLINIC_IDS,
  CLINIC_META,
  SEGMENTS,
  STATUS_INITIAL,
  STATUS_KEY,
  type ClinicStatus,
} from "@/lib/workspace/fixtures/founder";
import { useUserState } from "@/lib/workspace/store";

import { LiveCustomersPage } from "./live/LiveCustomersPage";

const TONE: Record<ClinicStatus, BadgeTone> = {
  Researched: "neutral",
  "Draft ready": "teal",
  Replied: "success",
  "Find buyer": "warning",
};

const NO_SEARCHES: string[] = [];

function CustomersBody() {
  const params = useSearchParams();
  const router = useRouter();
  const [statuses, setStatuses] = useUserState<Record<string, ClinicStatus>>(
    STATUS_KEY,
    STATUS_INITIAL,
  );
  const [searches, setSearches] = useUserState<string[]>("fd:lookalikes", NO_SEARCHES);
  const [picked, setPicked] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  // Set after a project is made from selected rows, so the table stays in view.
  const [created, setCreated] = useState<{ id: string; count: number } | null>(null);
  const { add: addProject } = useProjects();

  const raw = params.get("segment");
  const segment = SEGMENTS.find((s) => s.id === raw) ?? SEGMENTS[0];
  const inSegment = CLINIC_IDS.filter((id) => CLINIC_META[id].segment === segment.id);
  const needle = filter.trim().toLowerCase();
  const ids = inSegment.filter(
    (id) => !needle || (companyById(id)?.name ?? "").toLowerCase().includes(needle),
  );
  const selection = useSelection(ids);
  const focus = (picked && ids.includes(picked) ? picked : null) ?? ids[0] ?? null;
  const focusCompany = focus ? companyById(focus) : null;
  const focusMeta = focus ? CLINIC_META[focus] : null;

  const submitSearch = () => {
    const q = query.trim();
    if (!q) return;
    setSearches([q, ...searches.filter((s) => s !== q)]);
    setQuery("");
  };

  return (
    <div>
      <PageTitle
        title="Customers"
        sub={`${segment.count} ${segment.name.toLowerCase()} clinics in Dubai, ${ids.length} researched so far.`}
        actions={
          <Button href="/projects/p-1" variant="quiet" size="sm">
            Create project
          </Button>
        }
      />

      <div className="mb-5 flex flex-wrap gap-2" role="tablist" aria-label="Segments">
        {SEGMENTS.map((s) => {
          const active = s.id === segment.id;
          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => router.replace(`/companies?segment=${s.id}`)}
              className={`h-8 rounded-full border px-3.5 text-sm ${
                active
                  ? "border-ink bg-ink text-on-ink"
                  : "border-line-strong text-ink hover:bg-surface-raised"
              }`}
            >
              {s.name} <span className={active ? "" : "text-ink-muted"}>{s.count}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div>
          {inSegment.length > 0 ? (
            <div className="mb-3 max-w-xs">
              <Input
                type="search"
                aria-label="Search clinics"
                placeholder="Search clinics in this segment"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              />
            </div>
          ) : null}
          <BulkBar count={selection.selected.length} onClear={selection.clear}>
            <Button
              size="xs"
              variant="quiet"
              onClick={() => {
                const names = selection.selected
                  .map((id) => companyById(id)?.name)
                  .filter(Boolean)
                  .join(", ");
                const project = addProject(
                  `Reach ${selection.selected.length} clinics: ${names}`,
                  "founder",
                );
                selection.clear();
                setCreated({ id: project.id, count: selection.selected.length });
              }}
            >
              Create project from selected
            </Button>
          </BulkBar>
          {created ? (
            <p
              role="status"
              className="mb-3 rounded-md bg-surface-raised px-3 py-2 text-sm text-ink"
            >
              Project started for {created.count} clinics. It waits for your approval before
              anything is sent.{" "}
              <Link href={`/projects/${created.id}`} className="underline underline-offset-4">
                Open it
              </Link>
            </p>
          ) : null}
          {ids.length === 0 ? (
            <EmptyBlock
              title={
                needle
                  ? "No clinics match"
                  : `No ${segment.name.toLowerCase()} clinics researched yet`
              }
              action={
                <Button href="/companies?segment=dental" variant="quiet" size="sm">
                  Start with Dental
                </Button>
              }
            >
              {segment.count} clinics are listed. Dental is where your product fits best, so
              research it first.
            </EmptyBlock>
          ) : (
            <div className="overflow-x-auto rounded-md border border-line">
              <table className="w-full text-left text-sm">
                <thead className="text-2xs uppercase tracking-wide text-ink-muted">
                  <tr>
                    <th className="w-8 px-4 py-2">
                      <Checkbox
                        aria-label="Select all clinics"
                        checked={selection.allSelected}
                        onChange={selection.toggleAll}
                      />
                    </th>
                    <th className="px-4 py-2 font-sans-medium">Company</th>
                    <th className="px-4 py-2 font-sans-medium">Signals</th>
                    <th className="px-4 py-2 font-sans-medium">Buyer</th>
                    <th className="px-4 py-2 font-sans-medium">Why now</th>
                    <th className="px-4 py-2 font-sans-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {ids.map((id) => {
                    const c = companyById(id);
                    const meta = CLINIC_META[id];
                    if (!c) return null;
                    const status = statuses[id] ?? STATUS_INITIAL[id];
                    const active = id === focus;
                    return (
                      <tr key={id} className={active ? "bg-surface-raised" : ""}>
                        <td className="px-4 py-3 align-top">
                          <Checkbox
                            aria-label={`Select ${c.name}`}
                            checked={selection.isSelected(id)}
                            onChange={() => selection.toggle(id)}
                          />
                        </td>
                        <td className="px-4 py-3 align-top">
                          <Link
                            href={`/companies/${id}`}
                            className="font-sans-semibold text-ink underline underline-offset-4"
                          >
                            {c.name}
                          </Link>
                          <p className="mt-1 text-xs text-ink-muted">
                            Fit {c.score ?? "Unknown"}
                            {c.score !== undefined ? " of 100" : ""}
                          </p>
                        </td>
                        <td className="px-4 py-3 align-top text-ink-muted">
                          {meta.signals.map((s) => (
                            <Claim key={s.text} claim={s} />
                          ))}
                        </td>
                        <td className="px-4 py-3 align-top">
                          {meta.buyerId ? (
                            <Link
                              href={`/contacts/${meta.buyerId}`}
                              className="text-ink underline underline-offset-4"
                            >
                              {meta.buyerName}
                            </Link>
                          ) : (
                            <span className="text-ink-muted">{meta.buyerName}</span>
                          )}
                        </td>
                        <td className="px-4 py-3 align-top">
                          <button
                            type="button"
                            className="text-left text-ink-muted underline underline-offset-4"
                            onClick={() => setPicked(id)}
                          >
                            {meta.whyNow.text}
                          </button>
                        </td>
                        <td className="px-4 py-3 align-top">
                          <Badge tone={TONE[status]} dot>
                            {status}
                          </Badge>
                          <div className="mt-2">
                            {status === "Find buyer" ? (
                              <Button
                                size="xs"
                                variant="quiet"
                                onClick={() => setStatuses({ ...statuses, [id]: "Researched" })}
                              >
                                Find buyer
                              </Button>
                            ) : status === "Replied" && meta.buyerId ? (
                              <Button href={`/messages/${meta.buyerId}`} size="xs" variant="quiet">
                                Open reply
                              </Button>
                            ) : status === "Draft ready" ? (
                              <Button href="/messages/review" size="xs" variant="quiet">
                                Review draft
                              </Button>
                            ) : meta.buyerId ? (
                              <Button
                                href={`/messages/new?person=${meta.buyerId}`}
                                size="xs"
                                variant="quiet"
                              >
                                Write
                              </Button>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <aside className="h-fit space-y-5">
          {focusCompany && focusMeta ? (
            <section className="rounded-md border border-line p-4">
              <h2 className="font-sans-semibold text-ink">Why {focusCompany.name}</h2>
              <p className="mt-2 text-sm text-ink-muted">{focusCompany.inShort}</p>
              <ul className="mt-3 space-y-2 text-sm">
                {focusCompany.reasons.map((r) => (
                  <li key={r.text}>
                    <Claim claim={r} />
                  </li>
                ))}
              </ul>
              <Link
                href={`/companies/${focusCompany.id}`}
                className="mt-3 inline-block text-sm font-sans-semibold text-ink underline underline-offset-4"
              >
                Open company
              </Link>
            </section>
          ) : null}

          <section className="rounded-md border border-line p-4">
            <h2 className="font-sans-semibold text-ink">Find companies like these</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Describe the kind of clinic you want more of.
            </p>
            <form
              className="mt-3 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                submitSearch();
              }}
            >
              <Input
                aria-label="Describe similar clinics"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Dental clinics with two branches"
              />
              <Button type="submit" size="sm" disabled={!query.trim()}>
                Find
              </Button>
            </form>
            {searches.length > 0 ? (
              <ul className="mt-3 space-y-2 text-sm" role="status">
                {searches.map((q) => (
                  <li key={q} className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-ink">{q}</span>
                    <span className="flex items-center gap-2 text-xs text-ink-muted">
                      <Provenance kind="told" />
                      Queued, results after the next read
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        </aside>
      </div>
    </div>
  );
}

export function FounderCustomers() {
  if (dataSource("founder") === "live") return <LiveCustomersPage />;
  return (
    <Screen what="your customers">
      <Suspense>
        <CustomersBody />
      </Suspense>
    </Screen>
  );
}
