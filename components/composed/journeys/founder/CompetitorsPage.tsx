"use client";

import Link from "next/link";
import { useState } from "react";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Claim } from "@/components/composed/workspace/Claim";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Provenance } from "@/components/ui/Provenance";
import { dataSource } from "@/lib/data/flags";
import { ago } from "@/lib/workspace/dates";
import { companyById } from "@/lib/workspace/fixtures";
import {
  CHANGES_INITIAL,
  CHANGES_KEY,
  COMPETITORS_KEY,
  COMPETITOR_COLS,
  COMPETITOR_ROWS,
  DIFFERENCES,
  WATCH_KEY,
  type CompetitorChange,
} from "@/lib/workspace/fixtures/founder";
import { useUserState } from "@/lib/workspace/store";

import { LiveCompetitorsPage } from "./live/LiveCompetitorsPage";

interface Extra {
  name: string;
  url: string;
}

const NO_EXTRA: Extra[] = [];
const NOT_WATCHING = false;

function CompetitorsBody() {
  const [changes] = useUserState<CompetitorChange[]>(CHANGES_KEY, CHANGES_INITIAL);
  const [extra, setExtra] = useUserState<Extra[]>(COMPETITORS_KEY, NO_EXTRA);
  const [watching, setWatching] = useUserState<boolean>(WATCH_KEY, NOT_WATCHING);
  const [viewing, setViewing] = useState<CompetitorChange | null>(null);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");

  const addCompetitor = () => {
    const n = name.trim();
    if (!n) return;
    setExtra([...extra, { name: n, url: url.trim() }]);
    setName("");
    setUrl("");
    setAdding(false);
  };

  return (
    <div>
      <PageTitle
        title="Competitors"
        sub="How you compare, with where each cell was read."
        actions={
          <>
            <Button variant="quiet" size="sm" onClick={() => setAdding(true)}>
              Add a competitor
            </Button>
            <Button
              size="sm"
              variant={watching ? "quiet" : "primary"}
              aria-pressed={watching}
              onClick={() => setWatching(!watching)}
            >
              {watching ? "Stop watching" : "Watch all"}
            </Button>
          </>
        }
      />

      {watching ? (
        <p role="status" className="mb-4 rounded-md bg-surface-raised px-4 py-3 text-sm text-ink">
          Watching {2 + extra.length} competitors. Price, product and hiring changes show here and
          on Home.
        </p>
      ) : null}

      <div className="overflow-x-auto rounded-md border border-line">
        <table className="w-full min-w-[56rem] text-left text-sm">
          <thead className="text-2xs uppercase tracking-wide text-ink-muted">
            <tr>
              <th className="px-4 py-2 font-sans-medium" />
              {COMPETITOR_COLS.map((c) => (
                <th key={c.id} className="px-4 py-2 font-sans-medium">
                  {c.companyId ? (
                    <Link
                      href={`/companies/${c.companyId}`}
                      className="underline underline-offset-4"
                    >
                      {c.name}
                    </Link>
                  ) : (
                    c.name
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {COMPETITOR_ROWS.map((row) => (
              <tr key={row.label}>
                <th
                  scope="row"
                  className="whitespace-nowrap px-4 py-3 align-top font-sans-semibold text-ink"
                >
                  {row.label}
                </th>
                {COMPETITOR_COLS.map((c) => (
                  <td key={c.id} className="px-4 py-3 align-top text-ink">
                    <Claim claim={row.cells[c.id]} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {extra.length > 0 ? (
        <ul className="mt-3 space-y-1 text-sm text-ink-muted" role="status">
          {extra.map((x) => (
            <li key={x.name} className="flex flex-wrap items-center gap-2">
              <span className="text-ink">{x.name}</span>
              {x.url ? <span>{x.url}</span> : null}
              <Provenance kind="told" />
              Added by you. First read in progress, it joins the table when done.
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="font-serif text-xl text-ink">Change detected</h2>
          {changes.length === 0 ? (
            <div className="mt-3">
              <EmptyBlock title="No changes since you started watching.">
                When a competitor changes price, product or hiring, it shows here.
              </EmptyBlock>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-line rounded-md border border-line">
              {changes.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <p className="text-sm text-ink">{c.what}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                      <Provenance kind={c.source} />
                      {c.sourceName}, {ago(c.daysAgo)}
                    </p>
                  </div>
                  <Button size="xs" variant="quiet" onClick={() => setViewing(c)}>
                    See before and after
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="font-serif text-xl text-ink">Where you differ</h2>
          <ul className="mt-3 divide-y divide-line rounded-md border border-line">
            {DIFFERENCES.map((d) => (
              <li key={d.text.text} className="p-4 text-sm">
                <p className="mb-1 text-xs uppercase tracking-wide text-ink-muted">
                  {d.kind === "lead" ? "Where you lead" : "What you lack"}
                </p>
                <Claim claim={d.text} />
              </li>
            ))}
          </ul>
        </section>
      </div>

      <Modal open={viewing !== null} onClose={() => setViewing(null)} title="Before and after">
        {viewing ? (
          <div className="space-y-4">
            <p className="text-sm text-ink">{viewing.what}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-md border border-line p-3">
                <p className="text-xs uppercase tracking-wide text-ink-muted">Before</p>
                <p className="mt-1 text-ink">{viewing.before}</p>
              </div>
              <div className="rounded-md border border-line-strong p-3">
                <p className="text-xs uppercase tracking-wide text-ink-muted">After</p>
                <p className="mt-1 text-ink">{viewing.after}</p>
              </div>
            </div>
            <p className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
              <Provenance kind={viewing.source} />
              {viewing.sourceName}, read {ago(viewing.daysAgo)}
            </p>
            <div className="flex flex-wrap gap-2">
              {companyById(viewing.companyId) ? (
                <Button href={`/companies/${viewing.companyId}`} variant="quiet" size="sm">
                  Open {companyById(viewing.companyId)?.name}
                </Button>
              ) : null}
              <Button variant="ghost" size="sm" onClick={() => setViewing(null)}>
                Close
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>

      <Modal open={adding} onClose={() => setAdding(false)} title="Add a competitor">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            addCompetitor();
          }}
        >
          <Field label="Name" htmlFor="comp-name">
            <Input id="comp-name" value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Website (optional)" htmlFor="comp-url">
            <Input
              id="comp-url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://"
            />
          </Field>
          <div className="flex gap-2">
            <Button type="submit" disabled={!name.trim()}>
              Add and read
            </Button>
            <Button type="button" variant="ghost" onClick={() => setAdding(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function CompetitorsPage() {
  if (dataSource("founder") === "live") return <LiveCompetitorsPage />;
  return (
    <Screen what="your competitors">
      <CompetitorsBody />
    </Screen>
  );
}
