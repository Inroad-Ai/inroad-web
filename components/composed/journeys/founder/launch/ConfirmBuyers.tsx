"use client";

import { useState } from "react";

import { ListSkeleton } from "@/components/composed/screen/Skeletons";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { TextLink } from "@/components/ui/TextLink";
import {
  productName,
  saveFounderProduct,
  startFounderSearch,
  useFounderSearch,
  useProductChoice,
  type FounderProductItem,
} from "@/lib/data/founder";
import { buyerFromGoal } from "@/lib/founder/buyer-from-goal";
import {
  checkWanted,
  firstProduct,
  withWanted,
  type FirstProduct,
} from "@/lib/founder/first-product";
import { isComplete, productNamedIn, type FounderIntent } from "@/lib/founder/product";
import { chooseProduct } from "@/lib/founder/selected-product";

import { goToProblem, WhoToFind } from "./WhoToFind";

const FAILED = "We could not start that. Try again in a moment.";

/** What the new sentence says, over where the product is searched for now. */
function startingAnswers(text: string, intent: FounderIntent): FirstProduct {
  const said = buyerFromGoal(text);
  return {
    ...firstProduct("", null),
    ...(intent.where ?? {}),
    ...(said.where ?? {}),
    buyers: said.buyer ? [said.buyer] : [],
  };
}

function BuyersForm({
  goalId,
  product,
  text,
  onSkip,
  onStarted,
}: {
  goalId: string;
  product: FounderProductItem;
  text: string;
  onSkip: () => void;
  onStarted: () => void;
}) {
  const target = { goalId, productId: product.id };
  const search = useFounderSearch(target);
  const [answers, setAnswers] = useState(() => startingAnswers(text, product.intent));
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const errors = checkWanted(answers);
  const next = withWanted(product.intent, answers);

  const status = search.status === "ready" ? search.data?.status : undefined;
  const running = status === "pending" || status === "running";
  // Null until the website is read or the founder describes the product.
  const ready = product.intent.product !== null && isComplete(next);

  async function start() {
    setTried(true);
    if (Object.keys(errors).length) return goToProblem(errors);
    setBusy(true);
    setProblem(null);
    try {
      await saveFounderProduct(target, next);
      await startFounderSearch(target);
      chooseProduct(goalId, product.id);
      onStarted();
    } catch (caught) {
      setProblem(caught instanceof Error && caught.message ? caught.message : FAILED);
      setBusy(false);
    }
  }

  // The API would hand back the search that runs, for the buyers it started with.
  if (running || !ready) {
    return (
      <div className="grid gap-3">
        <p role="status" className="text-sm text-ink">
          {running
            ? "The new name is saved. A search is still running for the buyers you had. When it ends, change who to find on "
            : "The new name is saved. We can search once we know your product. See what is missing on "}
          <TextLink href="/product">your product page</TextLink>.
        </p>
        <Button size="sm" className="w-fit" onClick={onSkip}>
          Close
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <div>
        <h3 className="text-base font-sans-semibold text-ink">
          Look for these buyers for {productName(product.intent)}?
        </h3>
        <p className="mt-1 text-sm text-ink-muted">
          The new name is saved. A new search spends credits, and the companies you have stay on
          your list.
        </p>
      </div>
      <WhoToFind
        answers={answers}
        errors={tried ? errors : {}}
        onChange={(patch) => setAnswers((now) => ({ ...now, ...patch }))}
      />
      {problem ? <Notice boxed>{problem}</Notice> : null}
      <div className="flex flex-wrap gap-2">
        <Button loading={busy || search.status === "loading"} onClick={() => void start()}>
          Yes, find customers
        </Button>
        <Button variant="ghost" disabled={busy} onClick={onSkip}>
          Not now
        </Button>
      </div>
    </div>
  );
}

/** Asked after a Find customers pipeline is edited to name another buyer or place. The name is
 * saved already; nothing is searched until the founder says yes. */
export function ConfirmBuyers({
  goalId,
  text,
  onSkip,
  onStarted,
}: {
  goalId: string;
  text: string;
  onSkip: () => void;
  onStarted: () => void;
}) {
  const { list, items, current } = useProductChoice(goalId);
  if (list.status === "loading") return <ListSkeleton label="Opening your product" rows={2} />;
  const product = productNamedIn(text, items) ?? current;
  if (list.status === "error" || !product) {
    return (
      <div className="grid gap-3">
        <Notice boxed>
          The new name is saved, but we could not open your product. Change who to find on your
          product page.
        </Notice>
        <Button size="sm" className="w-fit" onClick={onSkip}>
          Close
        </Button>
      </div>
    );
  }
  return (
    <BuyersForm
      key={product.id}
      goalId={goalId}
      product={product}
      text={text}
      onSkip={onSkip}
      onStarted={onStarted}
    />
  );
}
