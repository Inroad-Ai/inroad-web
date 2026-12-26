"use client";

import { useSyncExternalStore } from "react";

import { heldSends, subscribe, type HeldSend } from "@/lib/outreach/held-sends";

const NONE: readonly HeldSend[] = [];

export function useHeldSends(): readonly HeldSend[] {
  return useSyncExternalStore(subscribe, heldSends, () => NONE);
}
