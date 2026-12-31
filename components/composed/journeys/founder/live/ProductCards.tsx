"use client";

import { Card } from "@/components/ui/Card";
import type { ProductSuggestion } from "@/lib/api-client/client";
import { checkRequired, type ProductForm } from "@/lib/founder/product";

import { ProductBasics } from "./ProductBasics";
import { ProductExtras, ProductWords } from "./ProductExtras";

/** Your product: the same short form as onboarding, then the optional detail below it. */
export function ProductCards({
  form,
  found,
  checking,
  readAgain,
  onChange,
}: {
  form: ProductForm;
  /** The last site read, for its buyer suggestions. */
  found: ProductSuggestion | null;
  /** Errors show only once the founder has tried to save. */
  checking: boolean;
  readAgain?: { reading: boolean; onRead: () => void };
  onChange: (patch: Partial<ProductForm>) => void;
}) {
  const errors = checking ? checkRequired(form) : {};
  return (
    <div className="grid min-w-0 grid-cols-1 items-start gap-5 xl:grid-cols-2">
      <div className="grid min-w-0 gap-5">
        <Card>
          <ProductBasics form={form} found={found} errors={errors} onChange={onChange} />
        </Card>
        <Card>
          <ProductWords form={form} onChange={onChange} />
        </Card>
      </div>
      <Card>
        <h2 className="font-sans-semibold text-base text-ink">More about your product</h2>
        <p className="mb-6 mt-1 text-sm text-ink-muted">
          Optional. Each one makes the list sharper. We filled what we found on your site.
        </p>
        <ProductExtras form={form} errors={errors} readAgain={readAgain} onChange={onChange} />
      </Card>
    </div>
  );
}
