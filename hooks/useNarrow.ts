"use client";

import { useCallback, useSyncExternalStore } from "react";

// The widths styles/dashboard.css changes at.
const DRAWER = "(max-width: 1023px)";
const PHONE = "(max-width: 639px)";

function useMedia(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Whether the menu is a drawer (a phone or a tablet), kept current as the screen turns. */
export const useNarrow = (): boolean => useMedia(DRAWER);

/** Whether the screen is as narrow as a phone. */
export const usePhone = (): boolean => useMedia(PHONE);
