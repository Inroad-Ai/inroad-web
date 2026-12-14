"use client";

import { useState } from "react";

import { ProductPageSample } from "@/components/composed/journeys/founder/ProductPageSample";
import { Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { dataSource } from "@/lib/data/flags";
import {
  saveProduct,
  useProduct,
  type Product,
  type ProductData,
  type ProductKind,
} from "@/lib/data/product";

const EMPTY: Product = {
  name: "",
  website: "",
  one_liner: "",
  description: "",
  category: "",
  kind: "software",
};

function ProductForm({ data }: { data: ProductData }) {
  const [form, setForm] = useState<Product>(data.product ?? EMPTY);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (patch: Partial<Product>) => {
    setSaved(false);
    setForm({ ...form, ...patch });
  };
  const ready = [form.name, form.one_liner, form.description, form.category].every((v) => v.trim());

  async function save() {
    setSaving(true);
    setError(null);
    try {
      await saveProduct(data, form);
      setSaved(true);
    } catch {
      setError("We could not save your product. Check the website address and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl">
      <PageTitle
        title="Your product"
        sub="Described once. Every search, draft and comparison uses it."
      />
      <div className="grid gap-5">
        <Field label="Name" htmlFor="product-name">
          <Input
            id="product-name"
            value={form.name}
            maxLength={120}
            onChange={(e) => set({ name: e.target.value })}
          />
        </Field>
        <Field label="Website (optional)" htmlFor="product-website">
          <Input
            id="product-website"
            value={form.website}
            placeholder="https://yourproduct.com"
            onChange={(e) => set({ website: e.target.value })}
          />
        </Field>
        <Field label="One line about it" htmlFor="product-line">
          <Input
            id="product-line"
            value={form.one_liner}
            maxLength={300}
            onChange={(e) => set({ one_liner: e.target.value })}
          />
        </Field>
        <Field label="What it does and who it is for" htmlFor="product-description">
          <Textarea
            id="product-description"
            className="min-h-28"
            value={form.description}
            maxLength={4000}
            onChange={(e) => set({ description: e.target.value })}
          />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Category" htmlFor="product-category">
            <Input
              id="product-category"
              value={form.category}
              maxLength={200}
              onChange={(e) => set({ category: e.target.value })}
            />
          </Field>
          <Field label="Kind" htmlFor="product-kind">
            <Select
              id="product-kind"
              value={form.kind}
              onChange={(e) => set({ kind: e.target.value as ProductKind })}
            >
              <option value="software">Software</option>
              <option value="physical">Physical product</option>
              <option value="service">Service</option>
            </Select>
          </Field>
        </div>
      </div>
      <div className="mt-6 flex items-center gap-3">
        <Button loading={saving} disabled={!ready} onClick={save}>
          Save product
        </Button>
        {saved ? (
          <span role="status" className="text-sm text-ink-muted">
            Saved.
          </span>
        ) : null}
      </div>
      {error ? (
        <Notice boxed className="mt-4">
          {error}
        </Notice>
      ) : null}
      <Notice tone="neutral" boxed className="mt-6">
        Customer search is not open yet. Your product is saved and will be used when it opens.
      </Notice>
    </div>
  );
}

function LiveProduct() {
  const state = useProduct();
  if (state.status === "loading") return <p className="text-sm text-ink-muted">Loading.</p>;
  if (state.status === "error" || !state.data) {
    return <Notice boxed>You have no customer goal yet. Add one from the goal menu.</Notice>;
  }
  // Keyed by goal so a saved product reloads the form once.
  return <ProductForm key={state.data.goalId} data={state.data} />;
}

export function ProductPage() {
  if (dataSource("companies") !== "live") return <ProductPageSample />;
  return (
    <Screen what="your product">
      <LiveProduct />
    </Screen>
  );
}
