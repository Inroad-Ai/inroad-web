"use client";

import { useEffect } from "react";

import { usePathname } from "next/navigation";

import { tourWanted } from "@/lib/ledger/actions-tour";
import { sessionStore } from "@/lib/ledger/session";
import { openOverlay, uiStore } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

/** Home draws first, then the tour points at it. */
const READY_MS = 700;

/** Opens the tour on Home when it was asked for, and by itself on the first day, once. */
export function useTourStart() {
  const parts = usePathname().split("/");
  const wanted = useStore(tourWanted);
  const { firstDay, tourSeen } = useStore(sessionStore);
  const fresh = !tourSeen && firstDay.some((key) => key === parts.at(-2));
  const start = parts.at(-1) === "home" && (wanted || fresh);
  useEffect(() => {
    if (!start) return;
    const timer = window.setTimeout(() => {
      const { overlay, panel, dialog } = uiStore.get();
      tourWanted.set(false);
      if (!overlay && !panel && !dialog) openOverlay("tour");
    }, READY_MS);
    return () => window.clearTimeout(timer);
  }, [start]);
}
