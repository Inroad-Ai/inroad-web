"use client";

import { useCallback, useEffect, useState } from "react";

import { readStorage, writeStorage } from "@/lib/browser-storage";
import { ALL_SEARCHES } from "@/lib/founder/searches";

/** Which of a product's searches the founder looks at. Kept per product in the browser, so it
 * stays the same on Leads, People, Competitors and Investors. */
export function useChosenSearch(productId: string) {
  const key = `inroad:founder-search:${productId}`;
  const [chosen, setChosen] = useState<string>(ALL_SEARCHES);

  // Read after mount only, so the server and first client render match.
  useEffect(() => {
    setChosen(readStorage(key) ?? ALL_SEARCHES);
  }, [key]);

  const choose = useCallback(
    (next: string) => {
      setChosen(next);
      writeStorage(key, next);
    },
    [key],
  );

  return { chosen, choose };
}
