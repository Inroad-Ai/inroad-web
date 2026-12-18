"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { StepProduct } from "@/components/composed/onboarding/StepProduct";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import {
  productName,
  removeFounderProduct,
  saveFounderProduct,
  startFirstWork,
  startFounderSearch,
  useFirstSearch,
  useFounderProduct,
  useProductChoice,
  useProductRead,
  type ProductRef,
} from "@/lib/data/founder";
import {
  checkAnswers,
  firstProduct,
  intentFromAnswers,
  type FirstProduct,
} from "@/lib/founder/first-product";
import {
  isComplete,
  checkForm,
  formFrom,
  intentFrom,
  websiteFrom,
  type FounderIntent,
  type ProductForm,
} from "@/lib/founder/product";
import { fillFromSite, siteRows, type SiteRow } from "@/lib/founder/site-read";
import { useGoals } from "@/lib/workspace/goals";

import { CustomerTypesEditor } from "./CustomerTypesEditor";
import { LoadingRows, ProductGate } from "./GoalGate";
import { PlacesAndLimits } from "./PlacesAndLimits";
import { ProductFields } from "./ProductFields";
import { ProductSummary } from "./ProductSummary";
import { ReadMySite } from "./ReadMySite";

type Busy = "save" | "search" | null;

const MORE_FIELDS = ["website", "features", "worksWith", "price"];
const LEAVE_OUT_FIELDS = ["excludeCompanies"];

function ProductEditor({
  target,
  saved,
  site,
  start,
}: {
  target: ProductRef;
  saved: FounderIntent;
  site: SiteRow[];
  /** A form already filled from the site, opened with what is still missing marked. */
  start?: ProductForm;
}) {
  const router = useRouter();
  const [form, setForm] = useState<ProductForm>(() => start ?? formFrom(saved));
  const [checking, setChecking] = useState(Boolean(start));
  const [busy, setBusy] = useState<Busy>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [current, setCurrent] = useState<FounderIntent>(saved);
  const [editing, setEditing] = useState(!isComplete(saved));
  const [showMore, setShowMore] = useState(false);
  const [moreOpen, setMoreOpen] = useState(
    () => start !== undefined && Object.keys(checkForm(start)).some((f) => MORE_FIELDS.includes(f)),
  );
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
      const stored = await saveFounderProduct(target, intentFrom(form));
      setForm(formFrom(stored));
      setCurrent(stored);
      setIsSaved(true);
      setEditing(false);
      if (next === "search") {
        await startFounderSearch(target);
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
      await startFounderSearch(target);
      router.push("/companies");
    } catch (caught) {
      setProblem(caught instanceof Error ? caught.message : "The search did not start. Try again.");
      setBusy(null);
    }
  }

  const readMySite = (
    <ReadMySite
      target={target}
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
          actions={<RemoveProduct target={target} />}
        />
        {readMySite}
        <ProductSummary
          saved={current}
          site={site}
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
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <PageTitle
        title={title}
        sub={
          start
            ? "We filled this from your site. Add what is marked, then we start the search."
            : "Described once. Every search uses it."
        }
      />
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
    </div>
  );
}

function ReadingSite({ website }: { website: string }) {
  return (
    <div className="max-w-3xl">
      <PageTitle
        title="Your product"
        sub={`We are reading ${website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}. About a minute; you can leave this page.`}
      />
      <LoadingRows label="Reading your site" />
    </div>
  );
}

/** The short questions from onboarding, for a product with no usable read of its site. */
function ShortProduct({
  target,
  goalText,
  hadSite,
  error,
}: {
  target: ProductRef;
  goalText: string;
  hadSite: boolean;
  error: string | null;
}) {
  const router = useRouter();
  const [answers, setAnswers] = useState<FirstProduct>(() => ({
    ...firstProduct(goalText, null),
    hasSite: !hadSite,
  }));
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(
    hadSite ? `We could not read your site${error ? `: ${error}` : "."}` : null,
  );

  async function start() {
    setChecking(true);
    if (Object.keys(checkAnswers(answers)).length > 0) return;
    setBusy(true);
    setProblem(null);
    try {
      await saveFounderProduct(target, intentFromAnswers(answers));
      await startFirstWork(target, answers.hasSite ? websiteFrom(answers.website) : null);
      router.push("/overview");
    } catch (caught) {
      setProblem(caught instanceof Error ? caught.message : "That did not work. Try again.");
      setBusy(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <StepProduct
        answers={answers}
        errors={checking ? checkAnswers(answers) : {}}
        suggestedSite={null}
        error={problem}
        onChange={(next) => setAnswers((now) => ({ ...now, ...next }))}
      />
      <Button className="mt-8" loading={busy} onClick={() => void start()}>
        Find customers
      </Button>
    </div>
  );
}

/** Shown while the founder has more than one product, so one always stays. */
function RemoveProduct({ target }: { target: ProductRef }) {
  const { items } = useProductChoice(target.goalId);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const product = items.find((item) => item.id === target.productId);
  if (items.length < 2 || !product) return null;

  async function remove() {
    setBusy(true);
    setError(null);
    try {
      await removeFounderProduct(target);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "That did not work. Try again.");
      setBusy(false);
    }
  }

  return (
    <>
      <Button size="sm" variant="quiet" onClick={() => setAsking(true)}>
        Remove this product
      </Button>
      <Modal
        open={asking}
        onClose={() => setAsking(false)}
        title={`Remove ${productName(product.intent)}?`}
      >
        <p className="text-sm text-ink-muted">
          Its details and customer list leave your products. Your other products stay as they are.
        </p>
        {error ? (
          <Notice boxed className="mt-4">
            {error}
          </Notice>
        ) : null}
        <div className="mt-5 flex gap-2">
          <Button loading={busy} onClick={() => void remove()}>
            Remove
          </Button>
          <Button variant="ghost" onClick={() => setAsking(false)}>
            Cancel
          </Button>
        </div>
      </Modal>
    </>
  );
}

function ProductBody({ target, goalText }: { target: ProductRef; goalText: string }) {
  const product = useFounderProduct(target);
  const read = useProductRead(target);
  const first = useFirstSearch(target);
  if (product.status === "loading" || read.status === "loading") {
    return <LoadingRows label="Loading your product" />;
  }
  if (product.status === "error") {
    return <ErrorBlock what="your product" onRetry={product.reload} />;
  }
  const latest = read.status === "ready" ? read.data : null;
  const site = latest?.status === "completed" && latest.product ? siteRows(latest.product) : [];

  if (!isComplete(product.data)) {
    if (first.phase === "reading") return <ReadingSite website={first.website} />;
    if (first.phase === "starting") return <ReadingSite website={latest?.website ?? ""} />;
    if (first.phase === "missing") {
      return <ProductEditor target={target} saved={product.data} site={site} start={first.form} />;
    }
    return (
      <ShortProduct
        target={target}
        goalText={goalText}
        hadSite={first.phase === "unread"}
        error={first.phase === "unread" ? first.error : null}
      />
    );
  }
  return <ProductEditor target={target} saved={product.data} site={site} />;
}

export function LiveProductPage() {
  const { active } = useGoals();
  return (
    <ProductGate title="Your product">
      {(target) => <ProductBody target={target} goalText={active?.text ?? ""} />}
    </ProductGate>
  );
}
