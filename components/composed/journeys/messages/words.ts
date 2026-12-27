import type { JourneyKey } from "@/lib/workspace/types";

export function messageWords(journey: JourneyKey): { title: string; one: string } {
  if (journey === "founder") return { title: "Emails", one: "email" };
  if (journey === "job_seeker") return { title: "Notes", one: "note" };
  return { title: "Messages", one: "message" };
}
