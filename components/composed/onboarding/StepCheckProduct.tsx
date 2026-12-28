"use client";

import { ProductBasics } from "@/components/composed/journeys/founder/live/ProductBasics";
import { ProductSaveBar } from "@/components/composed/journeys/founder/live/ProductSaveBar";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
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
  onReadAgain,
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
  onReadAgain: () => void;
}) {
  const named = form.name.trim();
  return (
    <div>
      <h1 className="text-balance text-2xl font-sans-semibold text-ink">
        {found ? "Check what we found" : "Tell us instead"}
      </h1>
      {found ? (
        <p className="mb-6 mt-2 text-sm text-ink-muted">
          {`We filled this from ${bare(website)}. Change anything that is wrong. You can add more later in Your product.`}
        </p>
      ) : (
        <div
          role="alert"
          className="mb-6 mt-4 flex gap-3 rounded-card border border-warning/30 bg-warning-subtle p-4"
        >
          <span className="shrink-0 text-warning">
            <Ic n="info" />
          </span>
          <div className="min-w-0">
            <p className="break-words font-sans-semibold text-ink">{`We cannot read ${bare(website)}`}</p>
            <p className="mt-1 text-sm text-ink-muted">
              We could not read the site. A few short answers are enough to go on.
            </p>
            <Button
              className="mt-3"
              size="sm"
              variant="quiet"
              disabled={busy}
              onClick={onReadAgain}
            >
              Try the website again
            </Button>
          </div>
        </div>
      )}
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
          Find my customers
        </Button>
      </ProductSaveBar>
    </div>
  );
}
