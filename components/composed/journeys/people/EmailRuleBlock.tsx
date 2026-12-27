"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { TextLink } from "@/components/ui/TextLink";
import { ApiError } from "@/lib/api-client/client";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { actionError, lookUpEmail } from "@/lib/data/meet-people";
import {
  PROVIDER_NAMES,
  PROVIDER_SITES,
  emailRule,
  finderIn,
  publicWays,
  type Finder,
} from "@/lib/data/email-rule";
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
  finders: Finder[] | null;
  links?: boolean;
  compact?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [empty, setEmpty] = useState<string | null>(null);
  const rule = emailRule(person, finders, empty);
  if (rule.kind === "has_email" || rule.kind === "loading") return null;

  async function find() {
    setBusy(true);
    setError(null);
    try {
      // The list reloads and says whether an address was found.
      await lookUpEmail(goalId, person.id);
    } catch (caught) {
      const noCredit = caught instanceof ApiError && caught.code === "provider_out_of_credit";
      const provider = noCredit ? finderIn(caught.message) : null;
      if (provider) setEmpty(provider);
      else setError(actionError(caught));
    } finally {
      setBusy(false);
    }
  }

  const ways = links ? publicWays(person) : [];
  return (
    <div className={compact ? "grid max-w-44 justify-items-end gap-1.5" : "grid gap-2"}>
      {/* A table row has room for the button only; the words are on their page. */}
      {compact && rule.kind !== "nothing_found" ? null : (
        <p className={compact ? "text-xs text-ink-muted" : "text-sm text-ink"}>{rule.text}</p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {rule.kind === "nothing_connected" ? (
          <Button
            href="/integrations"
            size="xs"
            className="border-solid"
            variant={compact ? "quiet" : "primary"}
          >
            Connect Apollo or Hunter
          </Button>
        ) : null}
        {rule.kind === "not_looked" ? (
          <Button
            size="xs"
            className="border-solid"
            variant={compact ? "quiet" : "primary"}
            loading={busy}
            onClick={() => void find()}
          >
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
