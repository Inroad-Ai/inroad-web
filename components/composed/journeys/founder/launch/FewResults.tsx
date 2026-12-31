"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import type { FounderRun } from "@/lib/api-client/client";
import { saveFounderProduct, type ProductRef } from "@/lib/data/founder";
import type { FounderIntent } from "@/lib/founder/product";
import { FEW_RESULTS, fewText, placeNames } from "@/lib/founder/results";

import { countryName } from "../live/CountryPicker";
import { useStartSearch } from "../live/SearchGate";
import { EndNotice } from "../results/EndNotice";
import { TellMe } from "../results/TellMe";

/** After a search that found only a few: the one change that finds more. */
export function FewResults({
  target,
  run,
  product,
}: {
  target: ProductRef;
  run: FounderRun;
  product: FounderIntent;
}) {
  const { start, busy, error } = useStartSearch(target);
  const [widening, setWidening] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const count = run.customers?.length ?? 0;
  if (run.status !== "completed" || count === 0 || count > FEW_RESULTS) return null;
  const canWiden =
    product.where !== null &&
    product.where.scope !== "worldwide" &&
    !product.customer_types.some((type) => type.kind === "place");

  async function lookAnywhere() {
    setWidening(true);
    setProblem(null);
    try {
      await saveFounderProduct(target, {
        ...product,
        where: { scope: "worldwide", countries: [], cities: [] },
      });
      await start();
    } catch (caught) {
      setProblem(caught instanceof Error ? caught.message : "That did not work. Try again.");
    } finally {
      setWidening(false);
    }
  }

  return (
    <div className="grid gap-2">
      <EndNotice
        title={`Only ${count} ${count === 1 ? "company fits" : "companies fit"} exactly`}
        actions={
          <>
            {canWiden ? (
              <Button size="sm" loading={widening || busy} onClick={() => void lookAnywhere()}>
                Look anywhere
              </Button>
            ) : null}
            <Button size="sm" variant="quiet" href="/product?tab=details">
              Change who we look for
            </Button>
            <TellMe target={target} />
          </>
        }
      >
        {fewText(placeNames(product, countryName), canWiden)}
      </EndNotice>
      {problem || error ? <Notice boxed>{problem ?? error}</Notice> : null}
    </div>
  );
}
