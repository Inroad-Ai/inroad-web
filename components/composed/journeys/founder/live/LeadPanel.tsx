"use client";

import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { IconButton } from "@/components/ui/IconButton";
import { CloseIcon } from "@/components/ui/Icons";
import { TextLink } from "@/components/ui/TextLink";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import type { ProductRef } from "@/lib/data/founder";
import { customerHref, domainOf, KIND_LABEL, webLink } from "@/lib/founder/customers";
import type { Lead } from "@/lib/founder/leads";

import { CustomerDetails } from "./CustomerDetails";
import { LeadStatus } from "./LeadStatus";
import { WriteMessage } from "./WriteMessage";

/** One lead beside the list, not over it, so the list stays scrollable: who they are, why they
 * fit, how to reach them, Write, and the full page. */
export function LeadPanel({
  lead,
  target,
  runId,
  onClose,
}: {
  lead: Lead;
  target: ProductRef;
  runId: string;
  onClose: () => void;
}) {
  const panel = useRef<HTMLElement>(null);
  const { customer } = lead;
  const site = webLink(customer.url);
  useEscapeKey(true, onClose);

  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
    // On a narrow screen the panel sits above the list, so bring it into view.
    if (panel.current && panel.current.getBoundingClientRect().top < 0) {
      panel.current.scrollIntoView({ block: "start" });
    }
  }, [customer.rank]);

  return (
    <aside
      ref={panel}
      tabIndex={-1}
      aria-label={customer.name}
      className="order-first scroll-mt-20 rounded-md border border-line bg-surface outline-none lg:sticky lg:top-20 lg:order-last lg:max-h-screen lg:self-start lg:overflow-y-auto"
    >
      <header className="flex items-start gap-3 border-b border-line px-5 pb-4 pt-5">
        <CompanyLogo logoUrl={null} seed={domainOf(customer)} size="md" />
        <div className="min-w-0 flex-1">
          <h2 className="break-words font-display text-title text-ink">{customer.name}</h2>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-muted">
            <span>{KIND_LABEL[customer.kind]}</span>
            <LeadStatus lead={lead} />
            {site ? (
              <TextLink href={site} external>
                Website
              </TextLink>
            ) : null}
          </p>
        </div>
        <IconButton label="Close" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </header>
      <div className="px-5 py-5">
        <div className="mb-5 flex flex-wrap items-start gap-3">
          <WriteMessage target={target} runId={runId} customer={customer} />
          <Button href={customerHref(runId, customer.rank)} variant="quiet">
            Open full page
          </Button>
        </div>
        <CustomerDetails customer={customer} />
      </div>
    </aside>
  );
}
