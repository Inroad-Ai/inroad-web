"use client";

import { useLaunch } from "@/components/composed/journeys/founder/launch/LaunchProvider";
import { countryName } from "@/components/composed/journeys/founder/live/CountryPicker";
import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { Skeleton } from "@/components/ui/Skeleton";
import { useFounderProduct, useProductChoice, type ProductRef } from "@/lib/data/founder";
import { placeNames } from "@/lib/founder/results";

import { FounderChecks } from "./FounderChecks";

function change() {
  return (
    <Button href="/product?tab=details" variant="quiet" size="xs">
      Change
    </Button>
  );
}

function Product({ target }: { target: ProductRef }) {
  const product = useFounderProduct(target);
  if (product.status === "loading") return <Skeleton className="h-48 rounded-card" />;
  if (product.status === "error") {
    return <ErrorBlock what="your product" message={product.message} onRetry={product.reload} />;
  }
  const { customer_types: types, where, exclude } = product.data;
  const leftOut = [...exclude.companies, ...exclude.kinds];
  return (
    <>
      <Panel title="Who we look for" action={change()}>
        {types.length === 0 ? (
          <p className="text-sm text-ink-muted">Say who buys your product and we look for them.</p>
        ) : null}
        <ul className="grid gap-3 text-sm">
          {types.map((type) => (
            <li key={type.id}>
              <p className="font-sans-semibold text-ink">{type.name}</p>
              <p className="text-ink-muted">{type.description}</p>
              {type.buyer_titles.length ? (
                <p className="text-ink">{type.buyer_titles.join(", ")}</p>
              ) : null}
            </li>
          ))}
        </ul>
      </Panel>
      <FounderChecks target={target} />
      {where ? (
        <Panel title="Where">
          <p className="text-sm text-ink">{placeNames(product.data, countryName) ?? "Worldwide"}</p>
        </Panel>
      ) : null}
      <Panel title="Left out">
        <p className="text-sm text-ink">{leftOut.length ? leftOut.join(", ") : "Nothing"}</p>
      </Panel>
    </>
  );
}

export function FounderRules({ goalId }: { goalId: string }) {
  const { list, current } = useProductChoice(goalId);
  const launch = useLaunch();
  if (list.status === "loading") return <Skeleton className="h-48 rounded-card" />;
  if (!current) {
    return (
      <EmptyBlock
        title="No product yet"
        action={
          <Button size="sm" onClick={launch}>
            Add your website
          </Button>
        }
      >
        Customers are found for one product at a time.
      </EmptyBlock>
    );
  }
  return <Product target={{ goalId, productId: current.id }} />;
}
