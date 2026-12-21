import type { JourneyKey } from "@/lib/workspace/types";

/** Questions offered when a new conversation starts. */
export const ASK_STARTERS: Record<JourneyKey, string[]> = {
  job_seeker: [
    "Which companies fit me best this week?",
    "Find 10 more companies like the ones I saved",
    "Draft a note to my top contact",
    "What changed since yesterday?",
    "How can I improve my profile?",
  ],
  founder: [
    "Which customers should I contact first?",
    "Find 10 more like my best customer",
    "What changed at my competitors?",
    "Draft a note to the best buyer",
  ],
  explore: [
    "What is moving in my industry?",
    "Find 10 more companies in this industry",
    "Who are the people to follow?",
    "Which companies should I save?",
  ],
  meet_people: [
    "Who is worth meeting?",
    "Draft an introduction request",
    "Find 5 more people who could help",
    "What changed since yesterday?",
  ],
};
