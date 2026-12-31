"use client";

import { useSettings } from "@/hooks/useSettings";
import { founderZone } from "@/lib/founder/send-later";

export function useFounderZone(): string {
  const { settings } = useSettings();
  return founderZone(settings?.routine.timezone, Intl.DateTimeFormat().resolvedOptions().timeZone);
}
