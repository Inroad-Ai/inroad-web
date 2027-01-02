"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { Ic } from "@/components/ui/kit";
import { fetchBilling } from "@/lib/api-client/billing";
import { credits } from "@/lib/billing";
import { useLive } from "@/lib/data/use-live";

/** The credits left, in the side menu on every screen. Nothing at all while billing is off. */
export function CreditsLink({ onClick }: { onClick: () => void }) {
  const billing = useLive(fetchBilling, "billing", true, { shared: true, kept: true });
  const enabled = billing.status === "ready" && billing.data.enabled;
  const { reload } = billing;
  const pathname = usePathname();
  const last = useRef(pathname);
  // The menu stays while pages change, and what was done on the last one may have used credits.
  useEffect(() => {
    if (last.current === pathname) return;
    last.current = pathname;
    if (enabled) reload();
  }, [pathname, enabled, reload]);

  if (billing.status !== "ready" || !billing.data.enabled) return null;
  const { balance, pro } = billing.data;
  return (
    <Link
      href="/settings#billing"
      onClick={onClick}
      className="mx-2 my-3 flex items-center gap-2 rounded-md border border-line bg-surface px-3 py-2 text-sm hover:bg-surface-raised touch:min-h-11"
    >
      <Ic n="zap" size="s" />
      <span className="tabular-nums text-ink">
        {balance > 0 || pro ? credits(balance) : "Free plan"}
      </span>
      <span className="ml-auto text-accent">{pro ? "View" : "Upgrade"}</span>
    </Link>
  );
}
