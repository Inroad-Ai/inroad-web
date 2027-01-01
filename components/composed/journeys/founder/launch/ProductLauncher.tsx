"use client";

import { useEffect, useState } from "react";

import { StepProduct } from "@/components/composed/onboarding/StepProduct";
import { Button } from "@/components/ui/Button";
import {
  addFounderProduct,
  startFirstWork,
  useProductChoice,
  type ProductRef,
} from "@/lib/data/founder";
import {
  checkAnswers,
  firstProduct,
  intentFromAnswers,
  type FirstProduct,
} from "@/lib/founder/first-product";
import { websiteFrom } from "@/lib/founder/product";

import { LaunchPreview } from "./LaunchPreview";

const LOOK_AFTER_MS = 600;

/** The typed website once typing stops, so each letter does not open a site. */
function useSettledSite(answers: FirstProduct): string | null {
  const site = answers.hasSite ? websiteFrom(answers.website) : null;
  const [settled, setSettled] = useState<string | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(site), LOOK_AFTER_MS);
    return () => clearTimeout(timer);
  }, [site]);
  return settled === site ? settled : null;
}

/** Says which product to find customers for. On the right: the product as soon as its website is
 * typed, and what comes next. */
export function ProductLauncher({
  goalId,
  onStarted,
  onCancel,
}: {
  goalId: string;
  onStarted: (target: ProductRef) => void;
  onCancel: () => void;
}) {
  const { items, max } = useProductChoice(goalId);
  const [answers, setAnswers] = useState<FirstProduct>(() => firstProduct("", null));
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const site = useSettledSite(answers);

  async function start() {
    setChecking(true);
    setProblem(null);
    if (Object.keys(checkAnswers(answers)).length > 0) return;
    if (max && items.length >= max) {
      setProblem(`You can have up to ${max} products. Remove one to add another.`);
      return;
    }
    setBusy(true);
    try {
      const target = {
        goalId,
        productId: await addFounderProduct(goalId, intentFromAnswers(answers)),
      };
      try {
        await startFirstWork(target, answers.hasSite ? websiteFrom(answers.website) : null);
      } catch {
        // The product is saved; the next screen offers the same start again.
      }
      onStarted(target);
    } catch (caught) {
      setProblem(caught instanceof Error ? caught.message : "That did not work. Try again.");
      setBusy(false);
    }
  }

  return (
    <StepProduct
      title="What should we find customers for?"
      answers={answers}
      errors={checking ? checkAnswers(answers) : {}}
      suggestedSite={null}
      error={problem}
      aside={<LaunchPreview website={site} hasSite={answers.hasSite} />}
      submit={
        <>
          <Button variant="quiet" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
          <Button loading={busy} onClick={() => void start()}>
            Find customers
          </Button>
        </>
      }
      onChange={(next) => setAnswers((now) => ({ ...now, ...next }))}
    />
  );
}
