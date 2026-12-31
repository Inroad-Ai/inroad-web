"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import type { FounderContact, FounderCustomer } from "@/lib/api-client/client";
import type { ProductRef } from "@/lib/data/founder";
import { startContact } from "@/lib/data/founder-outreach";
import { useEmailFinders } from "@/lib/data/use-email-rule";
import { nextStep } from "@/lib/founder/next-step";

/** The one thing to do next for a company. Writing is only offered when there is an address. */
export function NextStepButton({
  target,
  runId,
  customer,
  contact,
  size = "sm",
  main = false,
}: {
  target: ProductRef;
  /** The run whose read made the list on screen (`listRunId`). */
  runId: string;
  customer: FounderCustomer;
  contact: FounderContact | null;
  size?: "sm" | "md";
  /** The main button of its screen, so writing is filled. */
  main?: boolean;
}) {
  const router = useRouter();
  const finders = useEmailFinders();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const step = nextStep(customer, contact, finders === null ? null : finders.length > 0);

  async function write() {
    setError(null);
    if (contact) return router.push(`/messages/new?person=${contact.person_id}`);
    setBusy(true);
    try {
      const started = await startContact(target.goalId, target.productId, runId, customer);
      router.push(`/messages/new?person=${started.person_id}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not open the message. Try again.");
      setBusy(false);
    }
  }

  if (step.kind === "none") {
    return <span className="whitespace-nowrap text-sm text-ink-muted">{step.label}</span>;
  }
  if (step.kind === "connect") {
    return (
      <Button href="/integrations" size={size} variant="quiet" icon={<Ic n="plug" />}>
        {step.label}
      </Button>
    );
  }
  if (step.kind === "page") {
    const web = step.href.startsWith("http");
    return (
      <Button
        href={step.href}
        size={size}
        variant="quiet"
        {...(web ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {step.label}
      </Button>
    );
  }
  return (
    <span className="inline-flex flex-col items-start gap-2">
      <Button
        size={size}
        variant={main && step.kind === "write" ? "primary" : "quiet"}
        icon={<Ic n="mail" />}
        loading={busy}
        onClick={() => void write()}
      >
        {step.label}
      </Button>
      {error ? <Notice boxed>{error}</Notice> : null}
    </span>
  );
}
