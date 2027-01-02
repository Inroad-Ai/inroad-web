import type { UsageItem } from "@/lib/api-client/client";
import type { JourneyKey } from "@/lib/workspace/types";

const LABELS: Record<UsageItem["key"], string> = {
  job_searches: "Job searches",
  company_research: "Companies read",
  drafts: "Messages written",
  ask: "Questions to Ask Introlee",
  customer_searches: "Customer searches",
  people_searches: "People searches",
};

const SHOWN: Record<JourneyKey, UsageItem["key"][]> = {
  job_seeker: ["job_searches", "company_research", "drafts", "ask"],
  founder: ["customer_searches", "ask"],
  meet_people: ["people_searches", "ask"],
  explore: ["ask"],
  general: ["ask"],
};

export interface UsageLine {
  key: string;
  label: string;
  value: string;
  resets: string | null;
}

/** "2 of 5 this hour", for the pipelines the person has. */
export function usageLines(items: UsageItem[], journeys: JourneyKey[]): UsageLine[] {
  const keys = new Set(journeys.flatMap((journey) => SHOWN[journey]));
  return items
    .filter((item) => keys.has(item.key))
    .map((item) => ({
      key: item.key,
      label: LABELS[item.key],
      value: `${item.used} of ${item.limit} ${item.period === "day" ? "today" : "this hour"}`,
      resets: item.used > 0 ? `Starts again in ${wait(item.resets_in)}` : null,
    }));
}

function wait(seconds: number): string {
  const minutes = Math.max(1, Math.ceil(seconds / 60));
  if (minutes > 90) return `${Math.ceil(minutes / 60)} hours`;
  return `${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
}
