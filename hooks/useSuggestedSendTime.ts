"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

import { nextSendTime, toLocalInput } from "@/lib/data/meet-report-actions";

/** The next time to send on the day in the address (?day=tuesday), as the time field
 * holds it. Empty without one. Reports links to Messages with the day. */
export function useSuggestedSendTime(): string {
  const day = useSearchParams().get("day");
  return useMemo(() => {
    const next = nextSendTime(day, new Date());
    return next ? toLocalInput(next) : "";
  }, [day]);
}
