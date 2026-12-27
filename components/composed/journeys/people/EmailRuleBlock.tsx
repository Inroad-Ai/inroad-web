"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { TextLink } from "@/components/ui/TextLink";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { actionError, lookUpEmail } from "@/lib/data/meet-people";
import {
  PROVIDER_NAMES,
  PROVIDER_SITES,
  emailRule,
  outOfCredit,
  publicWays,
} from "@/lib/data/email-rule";
import { rememberLookup, useLookup } from "@/lib/data/use-email-rule";
import { safeHref } from "@/lib/safe-href";

/** What to do about a meet people person with no usable email: the plain
 * words, the one button, and their public pages. Renders nothing when there is
 * an address. */
export function EmailRuleBlock({
  person,
  goalId,
  finders,
  links = true,
  compact = false,
}: {
  person: MeetPerson;
  goalId: string;
  finders: string[] | null;
  links?: boolean;
  compact?: boolean;
}) {
  const lookup = useLookup(person.id, finders);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const rule = emailRule(person, finders, lookup);
  if (rule.kind === "has_email" || rule.kind === "loading") return null;

  async function find() {
    if (!finders) return;
    setBusy(true);
    setError(null);
    try {
      const found = await lookUpEmail(goalId, person.id);
      rememberLookup(person.id, finders, found ? null : { result: "nothing" });
    } catch (caught) {
      const message = actionError(caught);
      const provider = outOfCredit(message);
      if (provider) rememberLookup(person.id, finders, { result: "no_credit", provider });
      else setError(message);
    } finally {
      setBusy(false);
    }
  }

  const ways = links ? publicWays(person) : [];
  return (
    <div className={compact ? "grid max-w-xs justify-items-start gap-1.5" : "grid gap-2"}>
      <p className={compact ? "text-xs text-ink-muted" : "text-sm text-ink"}>{rule.text}</p>
      <div className="flex flex-wrap items-center gap-2">
        {rule.kind === "nothing_connected" ? (
          <Button href="/integrations" size="xs">
            Connect Apollo or Hunter
          </Button>
        ) : null}
        {rule.kind === "not_looked" ? (
          <Button size="xs" loading={busy} onClick={() => void find()}>
            Find email
          </Button>
        ) : null}
        {rule.kind === "no_credit" ? (
          <Button
            size="xs"
            href={PROVIDER_SITES[rule.provider] ?? "/integrations"}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open {PROVIDER_NAMES[rule.provider] ?? rule.provider}
          </Button>
        ) : null}
        {ways.map((way) => {
          const href = safeHref(way.href);
          return href ? (
            <TextLink key={way.label} href={href} external className="text-sm">
              {way.label}
            </TextLink>
          ) : null;
        })}
      </div>
      {error ? <Notice size="xs">{error}</Notice> : null}
    </div>
  );
}
