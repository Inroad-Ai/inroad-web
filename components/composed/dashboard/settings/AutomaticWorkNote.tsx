"use client";

import { Notice } from "@/components/ui/Notice";
import { TextLink } from "@/components/ui/TextLink";
import { fetchBilling } from "@/lib/api-client/billing";
import { useLive } from "@/lib/data/use-live";

/** Beside every switch for work that starts by itself: on Free it can be on and do nothing. */
export function AutomaticWorkNote({ className }: { className?: string }) {
  const billing = useLive(fetchBilling, "billing-automatic", true, { shared: true });
  if (billing.status !== "ready" || !billing.data.automatic_work_paused) return null;
  return (
    <Notice tone="neutral" boxed className={className}>
      On Free, IntroLee works when you ask it to. The daily review, daily drafting and scheduled
      searches start once you have Pro or credits.{" "}
      <TextLink href="/settings#billing">See plans and credits</TextLink>
    </Notice>
  );
}
