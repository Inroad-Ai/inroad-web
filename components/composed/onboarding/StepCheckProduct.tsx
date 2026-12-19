"use client";

import { ProductCards } from "@/components/composed/journeys/founder/live/ProductCards";
import { ProductSaveBar } from "@/components/composed/journeys/founder/live/ProductSaveBar";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import type { ProductSuggestion } from "@/lib/api-client/client";
import type { ProductForm } from "@/lib/founder/product";
import type { SiteRow } from "@/lib/founder/site-read";

const bare = (site: string) => site.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** Onboarding's last screen for a founder with a website: the product as four cards. */
export function StepCheckProduct({
  website,
  found,
  form,
  site,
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
  site: SiteRow[];
  checking: boolean;
  busy: boolean;
  error: string | null;
  onChange: (patch: Partial<ProductForm>) => void;
  onFind: () => void;
}) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <h1 className="text-balance font-display text-title text-ink">
        {found
          ? `Here is what we found on ${bare(website)}. Is this right?`
          : "Tell us about your product"}
      </h1>
      <p className="mb-6 mt-2 text-sm text-ink-muted">
        Fix or add anything. Every customer search uses these rows.
      </p>
      {!found ? (
        <Notice boxed className="mb-6">
          We could not read your site. Fill the required rows to continue.
        </Notice>
      ) : null}
      <ProductCards form={form} site={site} found={found} checking={checking} onChange={onChange} />
      <ProductSaveBar
        visible
        message="Check the rows, then we start looking for customers."
        problem={error}
      >
        <Button loading={busy} onClick={onFind}>
          Find customers
        </Button>
      </ProductSaveBar>
    </div>
  );
}
