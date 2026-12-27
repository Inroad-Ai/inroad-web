/** Step 3: the four pipelines, and which one starts picked. */

import type { JourneyId } from "@/lib/api-client/pending-paths";
import type { PathChoice } from "@/lib/journeys/path-choice";

export interface Pipeline {
  id: JourneyId;
  name: string;
  answer: string;
  get: string;
  resume: string;
}

export const PIPELINES: Pipeline[] = [
  {
    id: "job_seeker",
    name: "Find a job",
    answer: "Job title, how you want to work",
    get: "Companies hiring for it and help writing to them",
    resume: "Resume: adds a lot",
  },
  {
    id: "founder",
    name: "Find customers",
    answer: "Your product and where to sell",
    get: "Companies that need it and who to write to",
    resume: "Resume: not needed",
  },
  {
    id: "explore",
    name: "Explore the market",
    answer: "One industry",
    get: "Its companies, people and what is changing",
    resume: "Resume: not needed",
  },
  {
    id: "meet_people",
    name: "Meet people",
    answer: "Who, why and where",
    get: "People worth meeting and a first message",
    resume: "Resume: helps",
  },
];

/** The pipeline the recommendation points to, or null when it is unclear or still thinking. */
export function fitting(choice: PathChoice | null): JourneyId | null {
  if (!choice) return null;
  return choice.kind === "recommended" || choice.kind === "keyword" ? choice.journey : null;
}

/** What is picked: their own tap first, then what fits what they said. */
export function picked(tapped: JourneyId | null, choice: PathChoice | null): JourneyId | null {
  return tapped ?? fitting(choice);
}

/** What the recommendation already read for the picked pipeline, to fill its screen. The
 * industry is only offered on Explore, never picked, so it has its own key. */
export function seedIntent(choice: PathChoice | null, journey: JourneyId): Record<string, string> {
  if (!choice || choice.kind !== "recommended" || choice.journey !== journey) return {};
  const details = choice.details ?? {};
  return {
    ...(details.industry ? { suggested_industry: details.industry } : {}),
    ...(details.who ? { who: details.who } : {}),
    ...(details.where ? { where_text: details.where } : {}),
  };
}
