"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { Provenance } from "@/components/ui/Provenance";
import { TextLink } from "@/components/ui/TextLink";
import { UrlInput } from "@/components/ui/UrlInput";
import type { ProductSuggestion } from "@/lib/api-client/client";
import { startReadMySite, useProductRead, type ProductRef } from "@/lib/data/founder";
import { websiteFrom } from "@/lib/founder/product";
import { siteRows, type SiteRow } from "@/lib/founder/site-read";

function SuggestedRow({ row }: { row: SiteRow }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-4 border-b border-line py-3">
      <dt className="text-sm text-ink-muted">{row.label}</dt>
      <dd className="min-w-0 text-ink">
        {row.value}
        <div className="mt-1 flex flex-wrap items-center gap-2">
          {row.url ? (
            <>
              <Provenance kind="public" label="From your site" />
              <TextLink href={row.url} external className="text-sm">
                See the page
              </TextLink>
            </>
          ) : (
            <Provenance kind="inferred" />
          )}
        </div>
        {row.quote ? <q className="mt-1 block text-sm text-ink-muted">{row.quote}</q> : null}
      </dd>
    </div>
  );
}

export function ReadMySite({
  target,
  website,
  onUse,
}: {
  target: ProductRef;
  website: string;
  onUse: (found: ProductSuggestion, website: string) => void;
}) {
  const read = useProductRead(target);
  const [typed, setTyped] = useState(website);
  const [starting, setStarting] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const latest = read.status === "ready" ? read.data : null;
  const running = latest?.status === "pending" || latest?.status === "running";
  const rows = latest?.status === "completed" && latest.product ? siteRows(latest.product) : [];

  async function start() {
    const address = websiteFrom(typed);
    if (!address) {
      setProblem("Type your website, like olostep.com.");
      return;
    }
    setStarting(true);
    setProblem(null);
    try {
      await startReadMySite(target, address);
    } catch (caught) {
      setProblem(caught instanceof Error ? caught.message : "That did not start. Try again.");
    } finally {
      setStarting(false);
    }
  }

  return (
    <Card className="mb-8">
      <h2 className="font-serif text-xl text-ink">Read my site</h2>
      <p className="mt-1 text-sm text-ink-muted">
        Inroad reads your website and suggests the rows below, each with the page it came from.
        Nothing changes until you use them.
      </p>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1">
          <Field label="Your website" htmlFor="read-site">
            <UrlInput
              id="read-site"
              placeholder="olostep.com"
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
            />
          </Field>
        </div>
        <Button loading={starting} disabled={starting || running} onClick={() => void start()}>
          {running ? "Reading your site" : "Read my site"}
        </Button>
      </div>
      {problem ? (
        <Notice boxed className="mt-4">
          {problem}
        </Notice>
      ) : null}
      {running ? (
        <p className="mt-4 text-sm text-ink-muted">
          Reading {latest?.website}. This takes about a minute; you can keep working.
        </p>
      ) : null}
      {latest?.status === "failed" ? (
        <Notice boxed className="mt-4">
          {latest.error ?? "We could not read that website."} Try again, or fill the rows in by
          hand.
        </Notice>
      ) : null}
      {latest?.status === "completed" ? (
        <div className="mt-4">
          {(latest.notes ?? []).map((note) => (
            <Notice key={note} boxed className="mb-3">
              {note}
            </Notice>
          ))}
          {rows.length ? (
            <>
              <p className="text-sm text-ink-muted">
                From {latest.pages?.length ?? 0} pages of {latest.website}.
              </p>
              <dl className="mt-2">
                {rows.map((row) => (
                  <SuggestedRow key={`${row.label}-${row.value}`} row={row} />
                ))}
              </dl>
              <Button
                className="mt-4"
                variant="quiet"
                onClick={() => latest.product && onUse(latest.product, latest.website)}
              >
                Use these rows
              </Button>
            </>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}
