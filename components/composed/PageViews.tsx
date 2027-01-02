"use client";

import { Analytics } from "@vercel/analytics/next";

import { pageAddress } from "@/lib/analytics-url";

/** Counts page views without the part of the address that can hold private codes. */
export function PageViews() {
  return <Analytics beforeSend={(event) => ({ ...event, url: pageAddress(event.url) })} />;
}
