"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { StepProduct } from "@/components/composed/onboarding/StepProduct";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { addFounderProduct, startFirstWork, useProductChoice } from "@/lib/data/founder";
import {
  checkAnswers,
  firstProduct,
  intentFromAnswers,
  type FirstProduct,
} from "@/lib/founder/first-product";
import { websiteFrom } from "@/lib/founder/product";

import { GoalGate } from "./GoalGate";

/** A new product of the same founder starts like the first one: its site is read, or the search starts. */
export function AddProductPage() {
  return <GoalGate title="Add a product">{(goalId) => <AddProduct goalId={goalId} />}</GoalGate>;
}

function AddProduct({ goalId }: { goalId: string }) {
  const router = useRouter();
  const { items, max } = useProductChoice(goalId);
  const [answers, setAnswers] = useState<FirstProduct>(() => firstProduct("", null));
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function add() {
    setChecking(true);
    setProblem(null);
    if (Object.keys(checkAnswers(answers)).length > 0) return;
    if (max && items.length >= max) {
      setProblem(`You can have up to ${max} products. Remove one to add another.`);
      return;
    }
    setBusy(true);
    try {
      const productId = await addFounderProduct(goalId, intentFromAnswers(answers));
      try {
        await startFirstWork(
          { goalId, productId },
          answers.hasSite ? websiteFrom(answers.website) : null,
        );
      } catch {
        // The product is saved; Home offers the same start again.
      }
      router.push("/overview");
    } catch (caught) {
      setProblem(caught instanceof Error ? caught.message : "That did not work. Try again.");
      setBusy(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <PageHeader title="Add a product" />
      <StepProduct
        submit={
          <>
            <Button variant="quiet" onClick={() => router.back()} disabled={busy}>
              Cancel
            </Button>
            <Button loading={busy} onClick={() => void add()}>
              Add and find customers
            </Button>
          </>
        }
        answers={answers}
        errors={checking ? checkAnswers(answers) : {}}
        suggestedSite={null}
        error={problem}
        onChange={(next) => setAnswers((now) => ({ ...now, ...next }))}
      />
    </div>
  );
}
