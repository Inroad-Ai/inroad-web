"use client";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import type { FounderRun } from "@/lib/api-client/client";
import { useFounderProduct, useFounderSearch } from "@/lib/data/founder";
import { isComplete, type FounderIntent } from "@/lib/founder/product";

interface NextStep {
  title: string;
  why: string;
  href: string;
  cta: string;
}

function nextStep(product: FounderIntent, run: FounderRun | null): NextStep {
  if (run?.status === "completed") {
    return {
      title: `${run.customers?.length ?? 0} possible customers for ${run.product.name}`,
      why: "Each one shows why it fits and how to reach it.",
      href: "/companies",
      cta: "See customers",
    };
  }
  if (run?.status === "pending" || run?.status === "running") {
    return {
      title: `Finding customers for ${run.product.name}`,
      why: "This takes about 2 to 3 minutes.",
      href: "/companies",
      cta: "See progress",
    };
  }
  if (!isComplete(product)) {
    return {
      title: "Describe your product",
      why: "Say what you sell and who could buy it. Every search uses it.",
      href: "/product",
      cta: "Open product",
    };
  }
  if (run) {
    return {
      title: "The search did not finish",
      why: run.error ?? "Something went wrong on our side.",
      href: "/companies",
      cta: "Try again",
    };
  }
  return {
    title: "Your product is ready",
    why: "Start a search to find your first customers.",
    href: "/companies",
    cta: "Find customers",
  };
}

/** The founder's next step on Home, from the goal's product and newest search. */
export function FounderToday({ goalId }: { goalId: string }) {
  const product = useFounderProduct(goalId);
  const search = useFounderSearch(goalId);
  if (product.status === "error" || search.status === "error") {
    return <Notice boxed>Could not load your search. Refresh to try again.</Notice>;
  }
  if (product.status !== "ready" || search.status !== "ready") {
    return <p className="text-sm text-ink-muted">Loading.</p>;
  }
  const next = nextStep(product.data, search.data);
  return (
    <div className="flex h-fit items-center justify-between gap-4 rounded-md border border-line p-4">
      <div className="min-w-0 flex-1">
        <p className="font-sans-semibold text-ink">{next.title}</p>
        <p className="mt-1 text-sm text-ink-muted">{next.why}</p>
      </div>
      <Button href={next.href} variant="quiet" size="sm" className="shrink-0">
        {next.cta}
      </Button>
    </div>
  );
}
