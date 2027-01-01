"use client";

import { useEffect, useState } from "react";

import { StepProduct } from "@/components/composed/onboarding/StepProduct";
import { Button } from "@/components/ui/Button";
import {
  addFounderProduct,
  findSameProduct,
  startFirstWork,
  useProductChoice,
  type ExistingProduct,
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
import { SameProduct } from "./SameProduct";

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
  onLeave,
}: {
  goalId: string;
  onStarted: (target: ProductRef) => void;
  onCancel: () => void;
  /** Called when the founder opens a product they already have, which is on another page. */
  onLeave?: () => void;
}) {
  const { items, max } = useProductChoice(goalId);
  const [answers, setAnswers] = useState<FirstProduct>(() => firstProduct("", null));
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [same, setSame] = useState<ExistingProduct | null>(null);
  const site = useSettledSite(answers);

  async function start() {
    setChecking(true);
    setProblem(null);
    if (Object.keys(checkAnswers(answers)).length > 0) return;
    setBusy(true);
    try {
      const existing = await findSameProduct(goalId, answers);
      if (existing) {
        setSame(existing);
        setBusy(false);
        return;
      }
    } catch (caught) {
      setProblem(caught instanceof Error ? caught.message : "That did not work. Try again.");
      setBusy(false);
      return;
    }
    await add();
  }

  async function add() {
    setProblem(null);
    if (max && items.length >= max) {
      setProblem(`You can have up to ${max} products. Remove one to add another.`);
      setBusy(false);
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
    <div className="grid grid-cols-1 gap-6">
      {same ? (
        <SameProduct
          key={same.target.productId}
          existing={same}
          adding={busy}
          problem={problem}
          onSearching={() => onStarted(same.target)}
          onAdd={() => void add()}
          onLeave={onLeave}
        />
      ) : null}
      <StepProduct
        title="What should we find customers for?"
        answers={answers}
        errors={checking ? checkAnswers(answers) : {}}
        suggestedSite={null}
        error={same ? null : problem}
        aside={<LaunchPreview website={site} hasSite={answers.hasSite} />}
        submit={
          <>
            <Button variant="quiet" onClick={onCancel} disabled={busy}>
              Cancel
            </Button>
            {same ? null : (
              <Button loading={busy} onClick={() => void start()}>
                Find customers
              </Button>
            )}
          </>
        }
        onChange={(next) => {
          setSame(null);
          setAnswers((now) => ({ ...now, ...next }));
        }}
      />
    </div>
  );
}
