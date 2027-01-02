"use client";

import { Notice } from "@/components/ui/Notice";
import { TextLink } from "@/components/ui/TextLink";
import { fetchBilling } from "@/lib/api-client/billing";
import { automaticWorkUses } from "@/lib/billing";
import { useLive } from "@/lib/data/use-live";

/** Beside every switch for work that starts by itself. On Free it can be on and do nothing, and
 * with Pro or credits it spends them without the person pressing anything. */
export function AutomaticWorkNote({ className }: { className?: string }) {
  const billing = useLive(fetchBilling, "billing-automatic", true, { shared: true });
  if (billing.status !== "ready" || !billing.data.enabled) return null;
  if (!billing.data.automatic_work_paused) {
    return (
      <Notice tone="neutral" boxed className={className}>
        {automaticWorkUses(billing.data)}{" "}
        <TextLink href="/settings#billing">See your credits</TextLink>
      </Notice>
    );
  }
  return (
    <Notice tone="neutral" boxed className={className}>
      On Free, Introlee works only when you ask it to. Work that starts by itself needs Pro or
      credits. {automaticWorkUses(billing.data)}{" "}
      <TextLink href="/settings#billing">See plans and credits</TextLink>
    </Notice>
  );
}
