"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { StepProduct } from "@/components/composed/onboarding/StepProduct";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import type { ProductSuggestion } from "@/lib/api-client/client";
import {
  productName,
  removeFounderProduct,
  saveFounderProduct,
  startFirstWork,
  startFounderSearch,
  startReadMySite,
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
  checkRequired,
  formFrom,
  intentFrom,
  isComplete,
  websiteFrom,
  withDefaults,
  type FounderIntent,
  type ProductForm,
} from "@/lib/founder/product";
import { fillFromSite, sourceRows, type SiteRow } from "@/lib/founder/site-read";
import { useGoals } from "@/lib/workspace/goals";

import { LoadingRows, ProductGate } from "./GoalGate";
import { ProductCards } from "./ProductCards";
import { ProductSaveBar, scrollToInvalid } from "./ProductSaveBar";

type Busy = "save" | "search" | null;

const bare = (site: string) => site.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** How many of the form's single-value rows have something in them. */
function filledCount(form: ProductForm): number {
  const lists = [form.features, form.worksWith, form.excludeCompanies];
  const texts = [
    form.name,
    form.oneLiner,
    form.website,
    form.category,
    form.description,
    form.price,
  ];
  return (
    texts.filter((text) => text.trim()).length +
    lists.filter((list) => list.length > 0).length +
    form.customerTypes.filter((type) => type.name.trim()).length
  );
}

interface ReadNote {
  tone: "success" | "error";
  text: string;
}

function ProductEditor({
  target,
  saved,
  site,
  found,
  start,
}: {
  target: ProductRef;
  saved: FounderIntent;
  site: SiteRow[];
  found: ProductSuggestion | null;
  /** A form already filled from the site, opened with what is still missing marked. */
  start?: ProductForm;
}) {
  const router = useRouter();
  const [form, setForm] = useState<ProductForm>(() => start ?? formFrom(saved));
  // A form opened from the site shows its gaps at once, not after a Save.
  const [checking, setChecking] = useState(Boolean(start));
  const [busy, setBusy] = useState<Busy>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [current, setCurrent] = useState<FounderIntent>(saved);
  const [note, setNote] = useState<ReadNote | null>(null);
  const [starting, setStarting] = useState(false);
  const read = useProductRead(target);
  const latest = read.status === "ready" ? read.data : null;
  const waiting = useRef<{ before: string | null } | null>(null);

  const baseline = useMemo(() => JSON.stringify(formFrom(current)), [current]);
  const dirty = JSON.stringify(form) !== baseline;
  const reading =
    starting ||
    (waiting.current !== null &&
      (!latest || latest.status === "running" || latest.status === "pending"));

  const change = (patch: Partial<ProductForm>) => {
    setForm((now) => ({ ...now, ...patch }));
    setIsSaved(false);
  };

  useEffect(() => {
    if (!waiting.current || !latest || latest.run_id === waiting.current.before) return;
    if (latest.status === "pending" || latest.status === "running") return;
    waiting.current = null;
    if (latest.status !== "completed" || !latest.product) {
      setNote({ tone: "error", text: "We could not read your site. Your rows did not change." });
      return;
    }
    const next = fillFromSite(form, latest.product, latest.website);
    const filled = filledCount(next) - filledCount(form);
    setForm(next);
    setIsSaved(false);
    setNote({
      tone: "success",
      text:
        filled > 0
          ? `Read ${bare(latest.website)}: ${filled} empty ${filled === 1 ? "row" : "rows"} filled. Check them below.`
          : `Read ${bare(latest.website)}: nothing new to fill. Your rows did not change.`,
    });
  }, [latest, form]);

  async function readAgain() {
    const address = websiteFrom(form.website);
    if (!address) {
      setNote({ tone: "error", text: "Add your website first, like olostep.com." });
      return;
    }
    setNote(null);
    waiting.current = { before: latest?.run_id ?? null };
    setStarting(true);
    try {
      await startReadMySite(target, address);
    } catch (caught) {
      waiting.current = null;
      setNote({
        tone: "error",
        text: caught instanceof Error ? caught.message : "That did not start. Try again.",
      });
    } finally {
      setStarting(false);
    }
  }

  async function submit(next: "save" | "search") {
    setChecking(true);
    setProblem(null);
    if (Object.keys(checkRequired(form)).length > 0) {
      setProblem("Some required rows are empty. They are marked in red.");
      scrollToInvalid();
      return;
    }
    setBusy(next);
    try {
      const stored = await saveFounderProduct(target, intentFrom(withDefaults(form)));
      setForm(formFrom(stored));
      setCurrent(stored);
      setIsSaved(true);
      setChecking(false);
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

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Your product"
        icon="globe"
        info={
          start
            ? "We filled this from your site. Add what is marked, then we start the search."
            : "Described once. Every search uses it."
        }
        actions={
          <>
            <Button
              size="sm"
              loading={busy === "search"}
              disabled={busy !== null}
              onClick={() => void submit("search")}
            >
              Find customers
            </Button>
            <RemoveProduct target={target} />
          </>
        }
      />
      {note ? (
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <Notice tone={note.tone} boxed className="flex-1">
            {note.text}
          </Notice>
          <Button type="button" size="xs" variant="ghost" onClick={() => setNote(null)}>
            Dismiss
          </Button>
        </div>
      ) : null}
      <ProductCards
        form={form}
        found={found}
        checking={checking}
        readAgain={{ reading, onRead: () => void readAgain() }}
        onChange={change}
      />
      {isSaved && !dirty ? (
        <Notice tone="success" boxed className="mt-6">
          Saved.
        </Notice>
      ) : null}
      <ProductSaveBar visible={dirty} message="You have unsaved changes." problem={problem}>
        <Button
          type="button"
          variant="quiet"
          loading={busy === "save"}
          disabled={busy !== null}
          onClick={() => void submit("save")}
        >
          Save
        </Button>
        <Button
          type="button"
          loading={busy === "search"}
          disabled={busy !== null}
          onClick={() => void submit("search")}
        >
          Save and search again
        </Button>
      </ProductSaveBar>
    </div>
  );
}

function ReadingSite({ website }: { website: string }) {
  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Your product"
        icon="globe"
        info={`We are reading ${website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}. About a minute; you can leave this page.`}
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
      {goalText ? (
        <p className="mb-4 text-sm text-ink-muted">
          You told us: <span className="text-ink">{goalText}</span>
        </p>
      ) : null}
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
    return <ErrorBlock what="your product" message={product.message} onRetry={product.reload} />;
  }
  const latest = read.status === "ready" ? read.data : null;
  const site =
    latest?.status === "completed" && latest.product
      ? sourceRows(latest.product, latest.website)
      : [];
  const found = latest?.status === "completed" ? (latest.product ?? null) : null;

  if (!isComplete(product.data)) {
    if (first.phase === "reading") return <ReadingSite website={first.website} />;
    if (first.phase === "starting") return <ReadingSite website={latest?.website ?? ""} />;
    if (first.phase === "missing") {
      return (
        <ProductEditor
          target={target}
          saved={product.data}
          site={site}
          found={found}
          start={first.form}
        />
      );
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
  return <ProductEditor target={target} saved={product.data} site={site} found={found} />;
}

export function LiveProductPage() {
  const { active } = useGoals();
  return (
    <ProductGate title="Your product">
      {(target) => <ProductBody target={target} goalText={active?.text ?? ""} />}
    </ProductGate>
  );
}
