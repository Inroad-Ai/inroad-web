"use client";

import { ProductBasics } from "@/components/composed/journeys/founder/live/ProductBasics";
import { ProductSaveBar } from "@/components/composed/journeys/founder/live/ProductSaveBar";
import { Button } from "@/components/ui/Button";
import type { ProductSuggestion } from "@/lib/api-client/client";
import { checkRequired, type ProductForm } from "@/lib/founder/product";

const bare = (site: string) => site.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** Onboarding's last screen for a founder with a website: the same few answers as a
 * founder without one, filled from the site. The rest waits for Your product. */
export function StepCheckProduct({
  website,
  found,
  form,
  checking,
  busy,
  error,
  onChange,
  onFind,
}: {
  website: string;
  /** Null when the site could not be read. */
  found: ProductSuggestion | null;
  form: ProductForm;
  checking: boolean;
  busy: boolean;
  error: string | null;
  onChange: (patch: Partial<ProductForm>) => void;
  onFind: () => void;
}) {
  const named = form.name.trim();
  return (
    <div>
      <h1 className="text-balance text-3xl font-sans-bold tracking-tight text-ink">
        {named ? `Tell us about ${named}` : "Tell us about your product"}
      </h1>
      <p className="mb-8 mt-2 text-sm text-ink-muted">
        {found
          ? `We filled this from ${bare(website)}. Change anything that is wrong. You can add more later in Your product.`
          : "We could not read your site. A few short answers and we start looking."}
      </p>
      <div className="rounded-card border border-line bg-surface p-5 shadow-sm">
        <ProductBasics
          form={form}
          found={found}
          errors={checking ? checkRequired(form) : {}}
          onChange={onChange}
        />
      </div>
      <ProductSaveBar visible message="The search takes about 2 to 3 minutes." problem={error}>
        <Button loading={busy} onClick={onFind}>
          Finish and find customers
        </Button>
      </ProductSaveBar>
    </div>
  );
}
