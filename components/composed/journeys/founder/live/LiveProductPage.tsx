"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { StepProduct } from "@/components/composed/onboarding/StepProduct";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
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
import { firstSearch } from "@/lib/founder/first-search";
import {
  checkRequired,
  formFrom,
  intentFrom,
  isComplete,
  siteName,
  websiteFrom,
  withDefaults,
  type FounderIntent,
  type ProductForm,
} from "@/lib/founder/product";
import { fillFromSite, sourceRows, type SiteRow } from "@/lib/founder/site-read";
import { useGoals } from "@/lib/workspace/goals";

import { ReportFailed, ReportNoSite, ReportReading, ReportUnread } from "../report/ReportStates";
import { SiteReport } from "../report/SiteReport";
import { LoadingRows, ProductGate } from "./GoalGate";
import { ProductCards } from "./ProductCards";
import { ProductSaveBar, scrollToInvalid } from "./ProductSaveBar";
import { SiteUnread } from "./SiteUnread";

type Busy = "save" | "search" | null;
type ProductTab = "report" | "details";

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
  lastRead,
  start,
  startProblem,
}: {
  target: ProductRef;
  saved: FounderIntent;
  site: SiteRow[];
  found: ProductSuggestion | null;
  /** How the newest read of the site ended; null before the first one. */
  lastRead: { failed: boolean; website: string } | null;
  /** A form already filled from the site, opened with what is still missing marked. */
  start?: ProductForm;
  /** Why the search this form was filled for did not start. */
  startProblem?: string | null;
}) {
  const router = useRouter();
  const [form, setForm] = useState<ProductForm>(() => start ?? formFrom(saved));
  // A form opened from the site shows its gaps at once, not after a Save.
  const [checking, setChecking] = useState(Boolean(start));
  const [busy, setBusy] = useState<Busy>(null);
  const asked = useSearchParams().get("tab");
  const [tab, setTab] = useState<ProductTab>(
    start || asked === "details" || (!found && !lastRead) ? "details" : "report",
  );
  const [problem, setProblem] = useState<string | null>(startProblem ?? null);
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
          ? `Read ${siteName(latest.website)}: ${filled} empty ${filled === 1 ? "row" : "rows"} filled. Check them below.`
          : `Read ${siteName(latest.website)}: nothing new to fill. Your rows did not change.`,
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
      setTab("details");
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

  function addSite() {
    setTab("details");
    // The form is drawn first; then the cursor goes to it.
    setTimeout(() => document.getElementById("extra-site")?.focus());
  }

  const address = siteName(lastRead?.website || current.product?.website || "");

  function report() {
    if (reading) return <ReportReading address={siteName(form.website)} />;
    if (found)
      return <SiteReport target={target} address={address} name={form.name} found={found} />;
    if (lastRead?.failed) return <ReportFailed onRetry={() => void readAgain()} />;
    if (!form.website.trim()) {
      return <ReportNoSite onAdd={addSite} />;
    }
    return <ReportUnread onRead={() => void readAgain()} />;
  }

  const details = (
    <>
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
      <ProductSaveBar
        aboveTabs
        visible={dirty}
        message="You have unsaved changes."
        problem={problem}
      >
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
    </>
  );

  return (
    <div>
      <PageHeader
        title="Website report"
        icon="globe"
        info={
          start
            ? "We filled this from your site. Add what is marked, then we start the search."
            : "How a buyer, Google and an AI assistant see your site, and the product we search for."
        }
        actions={
          <>
            {form.website.trim() ? (
              <Button size="sm" variant="quiet" loading={reading} onClick={() => void readAgain()}>
                Check my website again
              </Button>
            ) : null}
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
      <div className="mb-5">
        <Tabs
          items={[
            { id: "report", label: "Report" },
            { id: "details", label: "Your product" },
          ]}
          activeId={tab}
          onChange={(id) => setTab(id as ProductTab)}
        />
      </div>
      {note ? (
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <Notice tone={note.tone} boxed className="flex-1">
            {note.text}
          </Notice>
          <Button type="button" size="xs" variant="ghost" onClick={() => setNote(null)}>
            Dismiss
          </Button>
        </div>
      ) : null}
      {tab === "report" ? report() : details}
    </div>
  );
}

function ReadingSite({ website }: { website: string }) {
  return (
    <div>
      <PageHeader
        title="Website report"
        icon="globe"
        info="About a minute; you can leave this page."
      />
      <ReportReading address={siteName(website)} />
    </div>
  );
}

/** The short questions from onboarding, for a product with no usable read of its site. */
function ShortProduct({
  target,
  goalText,
  unread,
}: {
  target: ProductRef;
  goalText: string;
  /** The site that did not open, when there was one. */
  unread: string | null;
}) {
  const router = useRouter();
  const start = useSearchParams().get("start");
  const [answers, setAnswers] = useState<FirstProduct>(() => ({
    ...firstProduct(goalText, null),
    hasSite: start !== "words" && (!unread || start === "page"),
    ...(unread ? { website: unread } : {}),
  }));
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  function switchTo(hasSite: boolean) {
    setAnswers((now) => ({ ...now, hasSite }));
    setChecking(false);
    // The box is swapped first; then the cursor goes to it.
    setTimeout(() => document.getElementById(hasSite ? "product-site" : "product-name")?.focus());
  }

  async function begin() {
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
      {unread ? (
        <div className="mb-8">
          <SiteUnread
            target={target}
            website={unread}
            onPage={() => switchTo(true)}
            onWords={() => switchTo(false)}
          />
        </div>
      ) : null}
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
      <Button className="mt-8" loading={busy} onClick={() => void begin()}>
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
  const search = useFirstSearch(target);
  if (product.status === "loading" || read.status === "loading") {
    return <LoadingRows label="Loading your website report" />;
  }
  if (product.status === "error") {
    return (
      <ErrorBlock what="your website report" message={product.message} onRetry={product.reload} />
    );
  }
  const latest = read.status === "ready" ? read.data : null;
  // The search hook loads on its own; what this page already knows decides the first draw, so
  // the short form never opens before a site that did not open is known.
  const first = search.phase === "none" ? firstSearch(product.data, latest, null) : search;
  const site =
    latest?.status === "completed" && latest.product
      ? sourceRows(latest.product, latest.website)
      : [];
  const found = latest?.status === "completed" ? (latest.product ?? null) : null;
  const lastRead = latest ? { failed: latest.status === "failed", website: latest.website } : null;

  if (!isComplete(product.data)) {
    if (first.phase === "reading") return <ReadingSite website={first.website} />;
    if (first.phase === "starting") return <ReadingSite website={latest?.website ?? ""} />;
    if (first.phase === "missing" || first.phase === "stopped") {
      return (
        <ProductEditor
          target={target}
          saved={product.data}
          site={site}
          found={found}
          lastRead={lastRead}
          start={first.form}
          startProblem={first.phase === "stopped" ? first.error : null}
        />
      );
    }
    return (
      <ShortProduct
        target={target}
        goalText={goalText}
        unread={first.phase === "unread" ? first.website : null}
      />
    );
  }
  return (
    <ProductEditor
      target={target}
      saved={product.data}
      site={site}
      found={found}
      lastRead={lastRead}
    />
  );
}

export function LiveProductPage() {
  const { active } = useGoals();
  return (
    <ProductGate title="Website report">
      {(target) => <ProductBody target={target} goalText={active?.text ?? ""} />}
    </ProductGate>
  );
}
