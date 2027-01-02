"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import { TextLink } from "@/components/ui/TextLink";
import {
  type Billing,
  fetchBilling,
  type Offer,
  openPortal,
  startCheckout,
} from "@/lib/api-client/billing";
import { requireAccessToken } from "@/lib/auth-native/browser";
import {
  type Before,
  actionLine,
  actionName,
  automaticWorkUses,
  credits,
  day,
  hasArrived,
  offerName,
  planLine,
  price,
} from "@/lib/billing";
import { useLive } from "@/lib/data/use-live";

import { DashboardPanel } from "../DashboardPanel";

const CHECK_EVERY_MS = 2000;
const CHECKS = 20;
const BEFORE_KEY = "inroad:before-checkout";
const NOTHING: Before = { balance: 0, lots: 0 };

/** The plan, the credits left and what can be bought. Nothing at all while billing is off. */
export function BillingPanel() {
  const billing = useLive(fetchBilling, "billing");
  const arriving = useArriving(billing.status === "ready" ? billing.data : null, billing.reload);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (billing.status === "error") {
    return <Notice tone="neutral">We could not read your plan and credits just now.</Notice>;
  }
  if (billing.status === "loading") return <Skeleton className="h-96 rounded-card" />;
  if (!billing.data.enabled) return null;
  const now = billing.data;

  async function leaveFor(what: string, address: (token: string) => Promise<string>) {
    setBusy(what);
    setError(null);
    try {
      window.location.assign(await address(await requireAccessToken()));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Payments are not available right now.");
      setBusy(null);
    }
  }

  return (
    <DashboardPanel
      id="billing"
      title="Plan and credits"
      description={planLine(now)}
      meta={
        now.pro ? (
          <Button
            size="sm"
            variant="quiet"
            loading={busy === "portal"}
            onClick={() => void leaveFor("portal", openPortal)}
          >
            Manage Pro
          </Button>
        ) : null
      }
    >
      {arriving === "waiting" ? (
        <Notice tone="neutral" boxed className="mb-4">
          Waiting for your payment to be confirmed. This takes a few seconds.
        </Notice>
      ) : null}
      {arriving === "arrived" ? (
        <Notice tone="success" boxed className="mb-4">
          Payment received. Your credits are ready.
        </Notice>
      ) : null}
      {arriving === "late" ? (
        <Notice tone="neutral" boxed className="mb-4">
          Your payment is not confirmed yet. If you paid, your credits will show here soon. You do
          not need to pay again.
        </Notice>
      ) : null}

      <p className="text-2xl font-sans-semibold tabular-nums text-ink">{credits(now.balance)}</p>
      <ul className="mt-1 text-sm text-ink-muted">
        {now.lots.map((lot) => (
          <li key={`${lot.source}:${lot.expires_at}`} className="tabular-nums">
            {credits(lot.remaining)} from {lot.source === "pro" ? "Pro" : "a pack"}, until{" "}
            {day(lot.expires_at)}
          </li>
        ))}
      </ul>

      <dl className="mt-5 grid gap-3 text-sm">
        {now.actions.map((action) => (
          <div
            key={action.action}
            className="flex flex-wrap items-baseline justify-between gap-x-4"
          >
            <dt className="text-ink">{actionName(action.action)}</dt>
            <dd className="tabular-nums text-ink-muted">{actionLine(action)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-ink-muted">
        {!now.pro && now.free_resets_at
          ? `Free uses start again on ${day(now.free_resets_at)}. `
          : null}
        A run that fails does not count. A search you stop early still does.
      </p>
      <Notice tone="neutral" boxed className="mt-6">
        {automaticWorkUses(now)} <TextLink href="/settings#when">Choose what runs</TextLink>
      </Notice>

      <ul className="mt-3 grid gap-3 sm:grid-cols-3">
        {now.offers
          .filter((offer) => !(offer.item === "pro" && now.pro))
          .map((offer) => (
            <OfferCard
              key={offer.item}
              offer={offer}
              billing={now}
              loading={busy === offer.item}
              disabled={busy !== null}
              onBuy={() => {
                keepBefore(now);
                void leaveFor(offer.item, (token) => startCheckout(offer.item, token));
              }}
            />
          ))}
      </ul>
      {error ? <Notice className="mt-3">{error}</Notice> : null}

      {now.recent.length > 0 ? (
        <details className="mt-6 text-sm">
          <summary className="cursor-pointer text-ink">Recent use</summary>
          <ul className="mt-3 grid gap-2">
            {now.recent.map((charge, index) => (
              <li
                key={`${charge.created_at}:${index}`}
                className="flex flex-wrap justify-between gap-x-4 text-ink-muted"
              >
                <span>
                  {actionName(charge.action)}, {day(charge.created_at)}
                </span>
                <span className="tabular-nums">
                  {charge.returned_at
                    ? "Given back"
                    : charge.free
                      ? "Free"
                      : credits(charge.credits)}
                </span>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </DashboardPanel>
  );
}

function OfferCard({
  offer,
  billing,
  loading,
  disabled,
  onBuy,
}: {
  offer: Offer;
  billing: Billing;
  loading: boolean;
  disabled: boolean;
  onBuy: () => void;
}) {
  const pro = offer.item === "pro";
  const name = offerName(offer.item);
  return (
    <li className="flex flex-col rounded-nest border border-line bg-surface p-4">
      <p className="text-sm font-sans-semibold text-ink">{name}</p>
      <p className="mt-1 text-lg font-sans-semibold tabular-nums text-ink">
        {price(offer.price_cents)}
        {pro ? <span className="text-sm font-normal text-ink-muted"> a month</span> : null}
      </p>
      <p className="mb-4 mt-1 text-sm leading-relaxed text-ink-muted">
        {pro
          ? `${credits(offer.credits)} every month${billing.actions.some((action) => action.needs_pro) ? ", and files and pictures in Ask" : ""}. Cancel any time.`
          : `${credits(offer.credits)}, paid once. They expire ${billing.pack_valid_days} days after you buy them.`}
      </p>
      <Button
        size="sm"
        variant={pro ? "primary" : "quiet"}
        className="mt-auto"
        loading={loading}
        disabled={disabled}
        onClick={onBuy}
      >
        {pro ? "Get Pro" : `Buy ${name.toLowerCase()}`}
      </Button>
    </li>
  );
}

/** After the checkout page sends the person back. Coming back proves nothing: only the server
 * hears from Polar, so this reads the balance again until what was bought is there. */
function useArriving(
  billing: Billing | null,
  reload: () => void,
): "waiting" | "arrived" | "late" | null {
  const [bought, setBought] = useState<{ item: string; before: Before } | null>(null);
  const [checks, setChecks] = useState(0);

  useEffect(() => {
    const address = new URL(window.location.href);
    const item = address.searchParams.get("paid");
    if (!item) return;
    setBought({ item, before: readBefore() });
    // A reload of the page must not wait for the same payment again.
    address.searchParams.delete("paid");
    // Polar adds one that opens the person's payment page: it must not stay in the address.
    address.searchParams.delete("customer_session_token");
    window.history.replaceState(window.history.state, "", address);
  }, []);

  const arrived = bought && billing && hasArrived(bought.item, bought.before, billing);
  const waiting = bought !== null && billing !== null && !arrived && checks < CHECKS;
  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => {
      reload();
      setChecks((n) => n + 1);
    }, CHECK_EVERY_MS);
    return () => clearTimeout(timer);
  }, [waiting, checks, reload]);

  if (!bought || !billing) return null;
  if (arrived) return "arrived";
  return waiting ? "waiting" : "late";
}

function keepBefore(billing: Billing): void {
  const before: Before = { balance: billing.balance, lots: billing.lots.length };
  try {
    window.sessionStorage.setItem(BEFORE_KEY, JSON.stringify(before));
  } catch {
    // Storage is blocked: the page then compares with nothing bought.
  }
}

function readBefore(): Before {
  try {
    const kept = JSON.parse(window.sessionStorage.getItem(BEFORE_KEY) ?? "null") as Before | null;
    return kept ?? NOTHING;
  } catch {
    return NOTHING;
  }
}
