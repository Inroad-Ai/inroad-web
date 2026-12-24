import { z } from "zod";

import { createStore } from "./create-store";
import type { Item } from "./types";

export interface Skill {
  name: string;
  jobs: number;
  shown: boolean;
  /** How the table names it when a job misses it. */
  missing?: string;
  time?: string;
  advice?: string;
  button?: string;
  steps?: string[];
}

export const SKILLS: Skill[] = [
  { name: "Figma", jobs: 14, shown: true },
  { name: "User tests", jobs: 11, shown: true },
  { name: "Working in a team", jobs: 9, shown: true },
  { name: "English, written", jobs: 8, shown: true },
  {
    name: "Portfolio link",
    jobs: 6,
    shown: false,
    missing: "Portfolio link",
    time: "One evening",
    advice: "You have the project. It needs a page.",
    button: "Write the page with me",
  },
  {
    name: "Design system work",
    jobs: 5,
    shown: false,
    missing: "Design system work",
    time: "One weekend",
    advice: "Redraw ten buttons and fields as one set.",
    button: "Show me the steps",
    steps: [
      "Pick ten buttons and fields from your clinic app",
      "Give them one size, one corner and one blue",
      "Draw each one resting, pressed and switched off",
      "Put them on one page and add it to your resume",
    ],
  },
  { name: "Basic HTML", jobs: 4, shown: true },
  {
    name: "Motion design",
    jobs: 3,
    shown: false,
    missing: "Motion design",
    time: "Two weeks",
    advice: "Only three jobs ask. Leave it for later.",
    button: "Remind me in March",
  },
];

const skillsSchema = z.object({ added: z.array(z.string()), counted: z.string() });
export const skillsStore = createStore(
  { added: [] as string[], counted: "Today, 08:10" },
  { key: "own-skills", schema: skillsSchema },
);

export const isShown = (skill: Skill, added: string[]) => skill.shown || added.includes(skill.name);

/** Jobs where one missing skill is the only thing in the way. */
export function openedJobs(items: Item[], skills: Skill[]): Item[] {
  const names = skills.flatMap((skill) => (skill.missing ? [skill.missing] : []));
  return items.filter((item) => item.missing !== undefined && names.includes(item.missing));
}

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six"];
export const inWords = (count: number) => WORDS[count] ?? String(count);

export function skillsHeadline(missing: number, jobs: number): string {
  if (missing === 0) return "Your resume shows everything these jobs ask for most";
  const things = missing === 1 ? "One thing stands" : `${inWords(missing)} things stand`;
  if (jobs === 0) return `${things} between you and more jobs`;
  return `${things} between you and ${jobs} more ${jobs === 1 ? "job" : "jobs"}`;
}
