import type { PipelineKey } from "./types";

export interface LostRow {
  name: string;
  reason: string;
  next: string;
}

export const LOST: Record<PipelineKey, { rows: LostRow[]; learnt: string }> = {
  find: {
    rows: [
      { name: "Vista Homes", reason: "Already uses another tool", next: "Ask again in June" },
      {
        name: "Brook Dental Group",
        reason: "Already uses another tool",
        next: "Ask again in June",
      },
      { name: "Alder Books", reason: "No budget this year", next: "Ask again in January" },
    ],
    learnt: "Ask early which tool they use. We now check it before we write.",
  },
  job: {
    rows: [
      { name: "Fern Studio", reason: "Wanted a third year student", next: "Nothing to change" },
      { name: "Pixel Yard", reason: "Closed the job", next: "We tell you if it opens again" },
    ],
    learnt: "Read the year they ask for first. We now leave out jobs for other years.",
  },
  meet: {
    rows: [{ name: "Karin Holm", reason: "Not now, raising money", next: "Say hello in June" }],
    learnt: "People who raise money have no time. We now wait two months.",
  },
  map: {
    rows: [
      { name: "Dr Lin Wei", reason: "No answer for 4 days", next: "Reminder today, 18:00" },
      { name: "Paulo Reis", reason: "No answer for 3 days", next: "Reminder today, 18:00" },
    ],
    learnt: "Doctors answer in the evening. We now send at 18:00.",
  },
};
