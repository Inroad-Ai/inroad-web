"use client";

import { useSiteLook } from "@/lib/data/founder";
import { siteName } from "@/lib/founder/product";

import { SiteCard } from "./SiteCard";

/** A website's own icon, name and line, read a moment after it was typed. */
export function SeenSite({ website }: { website: string }) {
  const look = useSiteLook(website);
  const seen = look === null || look === "looking" ? null : look;
  return (
    <SiteCard
      website={website}
      facts={seen?.facts ?? null}
      looking={look === "looking"}
      note={
        seen?.status === "unreachable"
          ? `${siteName(website)} did not open just now. Check the spelling, or go on and we try again.`
          : null
      }
    />
  );
}
