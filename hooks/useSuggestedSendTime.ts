"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { nextSendTime, toLocalInput } from "@/lib/data/meet-report-actions";

/** The next time to send on the day in the address (?day=tuesday), as the time field
 * holds it. Empty without one. Reports links to Messages with the day. */
export function useSuggestedSendTime(): string {
  const day = useSearchParams().get("day");
  const [time] = useState(() => {
    const next = nextSendTime(day, new Date());
    return next ? toLocalInput(next) : "";
  });
  return time;
}
