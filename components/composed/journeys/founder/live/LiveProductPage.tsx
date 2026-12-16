"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ErrorBlock } from "@/components/composed/screen/Screen";
import { ComingSoon } from "@/components/composed/workspace/ComingSoon";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Provenance } from "@/components/ui/Provenance";
import { saveFounderProduct, startFounderSearch, useFounderProduct } from "@/lib/data/founder";
import { fillFromSite } from "@/lib/founder/site-read";
import {
  isComplete,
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
import { ProductSummary } from "./ProductSummary";
import { ReadMySite } from "./ReadMySite";

type Busy = "save" | "search" | null;

// Shown until their backend exists; each one moves onto the page when it does.
const HELD = [
  {
    name: "Strongest claim and proof",
    line: "Your main promise, and the case studies that back it.",
  },
  { name: "Tick segments", line: "Choose which kinds of customer each search looks for." },
  {
    name: "Start from what you told us",
    line: "Use your setup answers so the page is never blank.",
  },
];

const MORE_FIELDS = ["website", "features", "worksWith", "price"];
const LEAVE_OUT_FIELDS = ["excludeCompanies"];

function ProductEditor({ goalId, saved }: { goalId: string; saved: FounderIntent }) {
  const router = useRouter();
  const [form, setForm] = useState<ProductForm>(() => formFrom(saved));
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState<Busy>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [current, setCurrent] = useState<FounderIntent>(saved);
  const [editing, setEditing] = useState(!isComplete(saved));
  const [showMore, setShowMore] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [leaveOutOpen, setLeaveOutOpen] = useState(false);

  // Errors stay quiet until the first try, then follow every change.
  const errors = checking ? checkForm(form) : {};
  const change = (patch: Partial<ProductForm>) => {
    setForm((current) => ({ ...current, ...patch }));
    setIsSaved(false);
  };

  async function submit(next: "save" | "search") {
    setChecking(true);
    setProblem(null);
    const found = Object.keys(checkForm(form));
    if (found.length > 0) {
      if (found.some((field) => MORE_FIELDS.includes(field))) setMoreOpen(true);
      if (found.some((field) => LEAVE_OUT_FIELDS.includes(field))) setLeaveOutOpen(true);
      setProblem("Some details are missing. They are marked above.");
      return;
    }
    setBusy(next);
    try {
      const stored = await saveFounderProduct(goalId, intentFrom(form));
      setForm(formFrom(stored));
      setCurrent(stored);
      setIsSaved(true);
      setEditing(false);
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

  async function confirm() {
    setBusy("search");
    setProblem(null);
    try {
      await startFounderSearch(goalId);
      router.push("/companies");
    } catch (caught) {
      setProblem(caught instanceof Error ? caught.message : "The search did not start. Try again.");
      setBusy(null);
    }
  }

  const readMySite = (
    <ReadMySite
      goalId={goalId}
      website={current.product?.website ?? ""}
      onUse={(found, website) => {
        setForm((now) => fillFromSite(now, found, website));
        setEditing(true);
        setMoreOpen(true);
        setIsSaved(false);
      }}
    />
  );

  const name = current.product?.name;
  const title = name && !editing ? `${name}, as Inroad understands it` : "Your product";

  if (!editing) {
    return (
      <div className="max-w-5xl">
        <PageTitle
          title={title}
          sub="Check each row. Every search for customers uses it."
          actions={<Provenance kind="told" label="Typed by you" />}
        />
        {readMySite}
        <ProductSummary
          saved={current}
          showMore={showMore}
          onToggleMore={() => setShowMore((open) => !open)}
          onEdit={() => {
            setEditing(true);
            setIsSaved(false);
          }}
        />
        {problem ? (
          <Notice boxed className="mt-6">
            {problem}
          </Notice>
        ) : isSaved ? (
          <Notice tone="success" boxed className="mt-6">
            Your product is ready.
          </Notice>
        ) : null}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button
            loading={busy === "search"}
            disabled={busy !== null}
            onClick={() => void confirm()}
          >
            Confirm and find customers
          </Button>
          <Button variant="quiet" disabled={busy !== null} onClick={() => setEditing(true)}>
            Edit
          </Button>
          <span className="text-sm text-ink-muted">A search takes about 2 to 3 minutes.</span>
        </div>
        <div className="mt-8 max-w-2xl">
          <ComingSoon items={HELD} />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <PageTitle title={title} sub="Described once. Every search uses it." />
      {readMySite}
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void submit("search");
        }}
      >
        <ProductFields form={form} errors={errors} onChange={change} part="main" />
        <Button
          type="button"
          className="mt-4"
          size="xs"
          variant="quiet"
          aria-expanded={moreOpen}
          onClick={() => setMoreOpen((open) => !open)}
        >
          {moreOpen ? "Hide details" : "More details: website, price, features"}
        </Button>
        {moreOpen ? (
          <div className="mt-4">
            <ProductFields form={form} errors={errors} onChange={change} part="more" />
          </div>
        ) : null}

        <h2 className="mt-8 font-serif text-xl text-ink">Who could buy it</h2>
        <p className="mb-3 mt-1 text-sm text-ink-muted">
          Up to 6 kinds of customer. Each one becomes a tab in your results.
        </p>
        <CustomerTypesEditor
          types={form.customerTypes}
          errors={errors}
          onChange={(customerTypes) => change({ customerTypes })}
        />

        <h2 className="mb-3 mt-8 font-serif text-xl text-ink">Questions that change the search</h2>
        <PlacesAndLimits form={form} errors={errors} onChange={change} part="where" />
        <Button
          type="button"
          className="mt-4"
          size="xs"
          variant="quiet"
          aria-expanded={leaveOutOpen}
          onClick={() => setLeaveOutOpen((open) => !open)}
        >
          {leaveOutOpen ? "Hide options" : "More options: who to leave out"}
        </Button>
        {leaveOutOpen ? (
          <div className="mt-4">
            <PlacesAndLimits form={form} errors={errors} onChange={change} part="leaveOut" />
          </div>
        ) : null}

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
            Confirm and find customers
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
          {isComplete(current) ? (
            <Button
              type="button"
              variant="ghost"
              disabled={busy !== null}
              onClick={() => {
                setForm(formFrom(current));
                setChecking(false);
                setProblem(null);
                setEditing(false);
              }}
            >
              Cancel
            </Button>
          ) : null}
          <span className="text-sm text-ink-muted">A search takes about 2 to 3 minutes.</span>
        </div>
      </form>
      <div className="mt-8">
        <ComingSoon items={HELD} />
      </div>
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
