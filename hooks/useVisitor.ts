"use client";

import { useEffect, useState } from "react";

import { NO_IP_PLACE, parseIpPlace, type IpPlace } from "@/lib/onboarding/geo";
import type { Visitor } from "@/lib/onboarding/home";
import { browserTimeZone, countryOfTimeZone } from "@/lib/onboarding/timezones";

/** The rough place of this visitor: their connection's city and country, and their time
 * zone's country. Null until `enabled` and read. */
export function useVisitor(enabled: boolean): Visitor | null {
  const [visitor, setVisitor] = useState<Visitor | null>(null);

  useEffect(() => {
    if (!enabled || visitor) return;
    const controller = new AbortController();
    const timeZoneCountry = countryOfTimeZone(browserTimeZone());
    (async () => {
      let ip: IpPlace = NO_IP_PLACE;
      try {
        const response = await fetch("/api/geo", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (response.ok) ip = parseIpPlace(await response.json());
      } catch {
        // No place from the connection is fine: the time zone or nothing stands in.
      }
      if (!controller.signal.aborted) setVisitor({ ip, timeZoneCountry });
    })();
    return () => controller.abort();
  }, [enabled, visitor]);

  return visitor;
}
