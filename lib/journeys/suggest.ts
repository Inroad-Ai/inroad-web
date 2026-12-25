import type { JourneyId } from "@/lib/api-client/pending-paths";

/**
 * Checked in this order; the first rule with a matching keyword wins. Job words come
 * before founder words so "a role at a startup" is a job search, and the loose meeting
 * words come last so "meet customers" is a founder goal.
 */
const RULES: { journey: JourneyId; keywords: string[] }[] = [
  { journey: "meet_people", keywords: ["co-founder", "cofounder", "mentor"] },
  {
    journey: "job_seeker",
    keywords: [
      "job",
      "role",
      "career",
      "position",
      "internship",
      "work at",
      "hire me",
      "move into",
    ],
  },
  {
    journey: "founder",
    keywords: [
      "customers",
      "clients",
      "sell",
      "launch my",
      "my product",
      "my startup",
      "my business",
      "investors",
      "raise funding",
    ],
  },
  {
    journey: "meet_people",
    keywords: ["meet", "introduce", "introduction", "networking", "network with", "connect with"],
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

const FOUNDER_WORDS = /(^|[^a-z])(founder|co-founder|cofounder|ceo)([^a-z]|$)/;

/**
 * The journey a goal sentence points to. With no goal, a person who describes themselves
 * as a founder gets the Founder journey; everyone else gets Explore.
 */
export function suggestJourney(goal: string | null | undefined, about?: string | null): JourneyId {
  const text = (goal ?? "").toLowerCase();
  if (!text.trim()) {
    return FOUNDER_WORDS.test((about ?? "").toLowerCase()) ? "founder" : "explore";
  }
  const hit = RULES.find((rule) => rule.keywords.some((word) => mentions(text, word)));
  return hit?.journey ?? "explore";
}

export const JOURNEY_ORDER: readonly JourneyId[] = [
  "founder",
  "job_seeker",
  "meet_people",
  "explore",
];

export const JOURNEYS: Record<JourneyId, { name: string; blurb: string; contains: string }> = {
  job_seeker: {
    name: "Find a job",
    blurb: "Find companies hiring for your kind of role, see who to reach, get introductions.",
    contains: "Companies, job posts, people, drafts",
  },
  founder: {
    name: "Find customers",
    blurb: "Find customers, investors or partners for your product.",
    contains: "Target companies, buyers, competitors, drafts",
  },
  explore: {
    name: "Explore the market",
    blurb: "Understand a space before making a decision.",
    contains: "Industries, companies, people, movement",
  },
  meet_people: {
    name: "Meet people",
    blurb: "Get introduced to people who can help, or who you can help.",
    contains: "Helpers, requests, introductions",
  },
  // Not offered as a pick: it is what a goal becomes when none of the four fits.
  general: {
    name: "Something else",
    blurb: "Something we research for you on the web and in our data, then suggest next steps.",
    contains: "What we found, sources, next steps",
  },
};
