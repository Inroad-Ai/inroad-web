"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Skeleton } from "@/components/ui/Skeleton";
import { useProfile } from "@/hooks/useProfile";
import { useStripScroll } from "@/hooks/useStripScroll";
import { fetchBilling } from "@/lib/api-client/billing";
import { useLive } from "@/lib/data/use-live";

import { PageNotice, SetupNotice } from "../PageNotice";
import { DeleteAccount } from "./DeleteAccount";
import { SettingsContent } from "./SettingsContent";
import { ADVANCED_TAB, SETTINGS_TABS, tabForHash, type SettingsTabId } from "./settings-tabs";

const SKELETON_SECTIONS = 3;

/** Old anchors whose content now lives on another page. */
const MOVED: Record<string, string> = {
  "#learning": "/rules#learning",
  "#career-arc": "/profile#profile-career-arc",
};

/** Account-level only. Everything about the person lives on the Profile page. */
export function SettingsPanel() {
  const router = useRouter();
  const { profile, loading, error } = useProfile();
  const billing = useLive(fetchBilling, "billing-tab");
  const [chosen, setTab] = useState<SettingsTabId>("you");
  // There is no Billing tab while billing is off.
  const noBilling = billing.status === "ready" && !billing.data.enabled;
  const tab = chosen === "billing" && noBilling ? "you" : chosen;
  const hasBilling = tab === "billing" || (billing.status === "ready" && billing.data.enabled);
  const strip = useStripScroll<HTMLDivElement>(`${tab}:${loading}`);

  // Read the hash after mount so the server and first client render agree.
  useEffect(() => {
    const read = () => {
      const moved = MOVED[window.location.hash];
      if (moved) router.replace(moved);
      else setTab(tabForHash(window.location.hash));
    };
    read();
    window.addEventListener("hashchange", read);
    // A link inside the app changes the address without a hashchange. Browsers without the
    // Navigation API keep the tab they are on.
    const { navigation } = window as { navigation?: EventTarget };
    let gone = false;
    // The address changes while React is still drawing, so this waits for it to finish.
    const readHere = () =>
      queueMicrotask(() => {
        if (!gone && window.location.pathname === "/settings") read();
      });
    navigation?.addEventListener("currententrychange", readHere);
    return () => {
      gone = true;
      window.removeEventListener("hashchange", read);
      navigation?.removeEventListener("currententrychange", readHere);
    };
  }, [router]);

  function choose(id: SettingsTabId) {
    setTab(id);
    window.history.replaceState(null, "", `#${id}`);
  }

  if (loading) {
    return (
      <div className="max-w-3xl space-y-6" role="status" aria-label="Loading your settings">
        {Array.from({ length: SKELETON_SECTIONS }).map((_, i) => (
          <Skeleton key={i} className="h-36 rounded-card" />
        ))}
      </div>
    );
  }
  if (error) return <PageNotice isError>{error}</PageNotice>;
  // Someone who never finished setup can still leave.
  if (!profile) {
    return (
      <div className="max-w-3xl space-y-6">
        <SetupNotice subject="account" />
        <DeleteAccount />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[14rem_minmax(0,1fr)]">
      <div
        ref={strip}
        role="tablist"
        aria-label="Settings"
        className="flex flex-wrap gap-1 max-sm:-mx-4 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:px-4 max-sm:scrollbar-none md:grid md:content-start"
      >
        {[...SETTINGS_TABS, ADVANCED_TAB]
          .filter((item) => item.id !== "billing" || hasBilling)
          .map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              data-on={tab === item.id}
              onClick={() => choose(item.id)}
              className={`shrink-0 whitespace-nowrap rounded-sm px-3 py-2 text-left text-sm touch:min-h-11 ${
                tab === item.id
                  ? "bg-accent-subtle font-sans-semibold text-accent"
                  : item.id === ADVANCED_TAB.id
                    ? "text-ink-muted hover:bg-surface-raised md:mt-4"
                    : "text-ink hover:bg-surface-raised"
              }`}
            >
              {item.label}
            </button>
          ))}
      </div>
      <div key={tab} className="max-w-3xl animate-fade-in space-y-6">
        <SettingsContent tab={tab} email={profile.email} />
      </div>
    </div>
  );
}
