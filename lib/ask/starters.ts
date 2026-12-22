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
    "Map my industry",
    "Which companies here are hiring?",
    "Who invests in this space?",
    "What did you find?",
  ],
  general: ["What did you find?", "What should I look into next?", "Research this further"],
  meet_people: [
    "Who did you find for me?",
    "Find more people to meet",
    "Write to the best one",
    "What changed since yesterday?",
  ],
};
