"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ErrorBlock } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { saveFounderProduct, startFounderSearch, useFounderProduct } from "@/lib/data/founder";
import {
  checkForm,
  formFrom,
  intentFrom,
  type FounderIntent,
  type ProductForm,
} from "@/lib/founder/product";

import { CustomerTypesEditor } from "./CustomerTypesEditor";
import { GoalGate, LoadingRows } from "./GoalGate";
import { PlacesAndLimits } from "./PlacesAndLimits";
import { ProductFields } from "./ProductFields";

type Busy = "save" | "search" | null;

function ProductEditor({ goalId, saved }: { goalId: string; saved: FounderIntent }) {
  const router = useRouter();
  const [form, setForm] = useState<ProductForm>(() => formFrom(saved));
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState<Busy>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  // Errors stay quiet until the first try, then follow every change.
  const errors = checking ? checkForm(form) : {};
  const change = (patch: Partial<ProductForm>) => {
    setForm((current) => ({ ...current, ...patch }));
    setIsSaved(false);
  };

  async function submit(next: "save" | "search") {
    setChecking(true);
    setProblem(null);
    if (Object.keys(checkForm(form)).length > 0) {
      setProblem("Some details are missing. They are marked above.");
      return;
    }
    setBusy(next);
    try {
      setForm(formFrom(await saveFounderProduct(goalId, intentFrom(form))));
      setIsSaved(true);
      if (next === "search") {
        await startFounderSearch(goalId);
        router.push("/companies");
      }
    } catch (caught) {
      setProblem(caught instanceof Error ? caught.message : "That did not work. Try again.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="max-w-3xl">
      <PageTitle title="Your product" sub="Described once. Every search uses it." />
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void submit("search");
        }}
      >
        <ProductFields form={form} errors={errors} onChange={change} />

        <h2 className="mt-8 font-serif text-xl text-ink">Who could buy it</h2>
        <p className="mb-3 mt-1 text-sm text-ink-muted">
          Up to 6 kinds of customer. Each one becomes a tab in your results.
        </p>
        <CustomerTypesEditor
          types={form.customerTypes}
          errors={errors}
          onChange={(customerTypes) => change({ customerTypes })}
        />

        <h2 className="mb-3 mt-8 font-serif text-xl text-ink">Where to search</h2>
        <PlacesAndLimits form={form} errors={errors} onChange={change} />

        {problem ? (
          <Notice boxed className="mt-6">
            {problem}
          </Notice>
        ) : isSaved ? (
          <Notice tone="success" boxed className="mt-6">
            Saved.
          </Notice>
        ) : null}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button type="submit" loading={busy === "search"} disabled={busy !== null}>
            Save and find customers
          </Button>
          <Button
            type="button"
            variant="quiet"
            loading={busy === "save"}
            disabled={busy !== null}
            onClick={() => void submit("save")}
          >
            Save
          </Button>
          <span className="text-sm text-ink-muted">A search takes about 2 to 3 minutes.</span>
        </div>
      </form>
    </div>
  );
}

function ProductBody({ goalId }: { goalId: string }) {
  const product = useFounderProduct(goalId);
  if (product.status === "loading") return <LoadingRows label="Loading your product" />;
  if (product.status === "error") {
    return <ErrorBlock what="your product" onRetry={product.reload} />;
  }
  return <ProductEditor goalId={goalId} saved={product.data} />;
}

export function LiveProductPage() {
  return <GoalGate title="Your product">{(goalId) => <ProductBody goalId={goalId} />}</GoalGate>;
}
