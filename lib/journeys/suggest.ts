import type { JourneyId } from "@/lib/api-client/pending-paths";

/** Checked in this order; the first journey with a matching keyword wins. */
const RULES: { journey: JourneyId; keywords: string[] }[] = [
  {
    journey: "meet_people",
    keywords: ["co-founder", "cofounder", "mentor", "meet", "introduce", "network", "connect with"],
  },
  {
    journey: "founder",
    keywords: ["customers", "users", "sell", "launch", "my product", "startup", "business"],
  },
  {
    journey: "job_seeker",
    keywords: ["role", "job", "hire me", "career", "work at", "move into"],
  },
  {
    journey: "explore",
    keywords: [
      "learn",
      "understand",
      "explore",
      "curious",
      "industry",
      "contribute",
      "open source",
      "channel",
      "audience",
      "content",
    ],
  },
];

const escape = (word: string) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** A keyword matches at the start of a word, so "roles" and "meeting" count. */
function mentions(text: string, word: string): boolean {
  return new RegExp(`(^|[^a-z])${escape(word)}`).test(text);
}

/** No goal, or no keyword match, means Explore. */
export function suggestJourney(goal: string | null | undefined): JourneyId {
  const text = (goal ?? "").toLowerCase();
  if (!text.trim()) return "explore";
  const hit = RULES.find((rule) => rule.keywords.some((word) => mentions(text, word)));
  return hit?.journey ?? "explore";
}

export const JOURNEY_ORDER: readonly JourneyId[] = [
  "job_seeker",
  "founder",
  "explore",
  "meet_people",
];

export const JOURNEYS: Record<JourneyId, { name: string; blurb: string; contains: string }> = {
  job_seeker: {
    name: "Job seeker",
    blurb: "Find companies hiring for your kind of role, see who to reach, get introductions.",
    contains: "Companies, job posts, people, drafts",
  },
  founder: {
    name: "Founder",
    blurb: "Find customers, investors or partners for your product.",
    contains: "Target companies, buyers, competitors, drafts",
  },
  explore: {
    name: "Explore an industry",
    blurb: "Understand a space before making a decision.",
    contains: "Industries, companies, people, movement",
  },
  meet_people: {
    name: "Meet people",
    blurb: "Get introduced to people who can help, or who you can help.",
    contains: "Helpers, requests, introductions",
  },
};
