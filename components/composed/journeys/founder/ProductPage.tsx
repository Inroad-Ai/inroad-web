"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Provenance } from "@/components/ui/Provenance";
import { Textarea } from "@/components/ui/Textarea";
import { dataSource } from "@/lib/data/flags";
import { ago } from "@/lib/workspace/dates";
import {
  PRODUCT_INITIAL,
  PRODUCT_KEY,
  type ProductRow,
  type ProductState,
} from "@/lib/workspace/fixtures/founder";
import { useUserState } from "@/lib/workspace/store";

import { LiveProductPage } from "./live/LiveProductPage";

function Row({ row, onSave }: { row: ProductRow; onSave: (value: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(row.value);

  return (
    <li className="p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 max-w-xl">
          <p className="text-xs uppercase tracking-wide text-ink-muted">{row.label}</p>
          {editing ? (
            <Textarea
              aria-label={row.label}
              className="mt-1 min-h-20"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
          ) : (
            <p className="mt-1 text-ink">{row.value}</p>
          )}
          <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <Provenance kind={row.source} />
            {row.source === "told" ? "Edited by you" : `Read ${ago(row.readDaysAgo)}`}
          </p>
        </div>
        {editing ? (
          <div className="flex gap-2">
            <Button
              size="xs"
              disabled={!draft.trim()}
              onClick={() => {
                onSave(draft.trim());
                setEditing(false);
              }}
            >
              Save
            </Button>
            <Button
              size="xs"
              variant="ghost"
              onClick={() => {
                setDraft(row.value);
                setEditing(false);
              }}
            >
              Cancel
            </Button>
          </div>
        ) : (
          <Button size="xs" variant="quiet" onClick={() => setEditing(true)}>
            Edit
          </Button>
        )}
      </div>
    </li>
  );
}

function ProductBody() {
  const router = useRouter();
  const [product, setProduct] = useUserState<ProductState>(PRODUCT_KEY, PRODUCT_INITIAL);
  const [url, setUrl] = useState(product.url);
  const [note, setNote] = useState("");

  const chosen = product.segments.filter((s) => s.checked);

  const update = (patch: Partial<ProductState>) => setProduct({ ...product, ...patch });

  return (
    <div className="max-w-3xl">
      <PageTitle
        title="Your product"
        sub="Described once. Every search, draft and comparison uses it."
      />

      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const clean = url.trim();
          if (!clean) return;
          update({
            url: clean,
            rows: product.rows.map((r) => (r.source === "told" ? r : { ...r, readDaysAgo: 0 })),
          });
          setNote(`Read ${clean} again. Rows you edited were left alone.`);
        }}
      >
        <div className="min-w-64 flex-1">
          <Field label="Product URL" htmlFor="product-url">
            <Input
              id="product-url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://yourproduct.com"
            />
          </Field>
        </div>
        <Button type="submit" variant="quiet" disabled={!url.trim()}>
          Read again
        </Button>
      </form>
      {note ? (
        <p role="status" className="mt-2 text-sm text-ink-muted">
          {note}
        </p>
      ) : null}

      <ul className="mt-6 divide-y divide-line rounded-md border border-line">
        {product.rows.map((row) => (
          <Row
            key={`${row.id}-${row.value}`}
            row={row}
            onSave={(value) =>
              update({
                rows: product.rows.map((r) =>
                  r.id === row.id ? { ...r, value, source: "told" } : r,
                ),
              })
            }
          />
        ))}
      </ul>

      <section className="mt-8">
        <h2 className="font-serif text-xl text-ink">Likely segments</h2>
        <p className="mt-1 text-sm text-ink-muted">Pick the ones to search first.</p>
        <ul className="mt-3 space-y-2">
          {product.segments.map((seg) => (
            <li key={seg.id} className="rounded-md border border-line p-4">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4"
                  checked={seg.checked}
                  onChange={(e) =>
                    update({
                      segments: product.segments.map((s) =>
                        s.id === seg.id ? { ...s, checked: e.target.checked } : s,
                      ),
                    })
                  }
                />
                <span>
                  <span className="font-sans-semibold text-ink">{seg.name}</span>
                  <span className="mt-1 block text-sm text-ink-muted">{seg.reason}</span>
                  <span className="mt-2 block">
                    <Provenance kind="inferred" />
                  </span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="font-serif text-xl text-ink">Questions that change the search</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <Field label="Which cities?" htmlFor="product-cities">
            <Input
              id="product-cities"
              value={product.cities}
              onChange={(e) => update({ cities: e.target.value })}
            />
          </Field>
          <Field label="Which languages do your customers use?" htmlFor="product-language">
            <Input
              id="product-language"
              value={product.language}
              onChange={(e) => update({ language: e.target.value })}
            />
          </Field>
        </div>
        <p className="mt-2 flex items-center gap-2 text-xs text-ink-muted">
          <Provenance kind="told" /> Your answers
        </p>
      </section>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Button
          disabled={chosen.length === 0}
          onClick={() => {
            update({ confirmed: true });
            router.push(`/companies?segment=${chosen[0]?.id ?? "dental"}`);
          }}
        >
          Confirm and find customers
        </Button>
        {chosen.length === 0 ? (
          <span className="text-sm text-ink-muted">Pick at least one segment.</span>
        ) : product.confirmed ? (
          <span className="text-sm text-ink-muted">Confirmed. You can change this any time.</span>
        ) : null}
      </div>
    </div>
  );
}

export function ProductPage() {
  if (dataSource("founder") === "live") return <LiveProductPage />;
  return (
    <Screen what="your product">
      <ProductBody />
    </Screen>
  );
}
