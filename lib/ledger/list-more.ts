import type { PipelineKey } from "./types";

export interface MoreCopy {
  groups: { name: string; options: string[] }[];
  /** The group that says where. The others say what. */
  place: number;
  example: string;
  /** What the preview hears. */
  said: string;
  get: string;
  find: string;
  nameLabel: string;
}

export const MORE: Record<PipelineKey, MoreCopy> = {
  find: {
    groups: [
      { name: "Companies like", options: ["Harbor Health", "Saltbox Retail", "Any of my replies"] },
      {
        name: "With this reason",
        options: ["Hiring for AI checks", "New head of support", "Customers complain"],
      },
      { name: "Where", options: ["Anywhere", "UK", "Gulf"] },
    ],
    place: 2,
    example: "For example: hotels in Dubai with a chat",
    said: "Companies in the Gulf where customers complain",
    get: "We open company pages, job posts and news. The first ones show in a few seconds.",
    find: "Find these companies",
    nameLabel: "Name of the company",
  },
  job: {
    groups: [
      { name: "Kind of work", options: ["Product design", "User research", "Brand design"] },
      { name: "Where", options: ["Remote", "Lahore", "I can move"] },
      { name: "Must be", options: ["Paid", "Open to students", "Closing this month"] },
    ],
    place: 1,
    example: "For example: small teams that ship apps",
    said: "User research, remote and paid",
    get: "We read job boards and company pages. The first ones show in a few seconds.",
    find: "Find these jobs",
    nameLabel: "Company that has the job",
  },
  meet: {
    groups: [
      { name: "They are", options: ["Founders", "Investors", "Data people"] },
      { name: "You share", options: ["A problem", "A city", "A school"] },
      { name: "Where", options: ["Anywhere", "Pakistan", "Europe"] },
    ],
    place: 2,
    example: "For example: people who left banking",
    said: "Data people from the same city",
    get: "We listen to talks and read posts. The first ones show in a few seconds.",
    find: "Find these people",
    nameLabel: "Name of the person",
  },
  map: {
    groups: [
      { name: "Which part", options: ["Women’s health", "Dental", "Home tests"] },
      { name: "Count", options: ["New companies", "Money raised", "Open jobs"] },
      { name: "Where", options: ["Anywhere", "Pakistan", "Gulf"] },
    ],
    place: 2,
    example: "For example: companies that sell to schools",
    said: "Dental companies in Pakistan",
    get: "We count from company registers. The first numbers show in a few seconds.",
    find: "Map this part",
    nameLabel: "Name of the company",
  },
};

export interface MoreQuery {
  choices: string[];
  place: string;
}

const plain = (text: string) => text.toLowerCase().replace(/’/g, "'");
const stem = (word: string) => word.replace(/(ies|es|s)$/, "");
const SMALL = ["with", "that", "this", "have", "from", "same", "anywhere", "companies", "people"];

/** Typed words choose the options they name, and win over what was ticked. */
export function readMore(pipeline: PipelineKey, picked: string[], typed: string): MoreQuery {
  const { groups, place } = MORE[pipeline];
  const words = plain(typed)
    .split(/[^a-z0-9']+/)
    .filter((word) => (word.length > 3 || word === "uk") && !SMALL.includes(word))
    .map(stem);
  const chosen = groups.map(({ options }, index) => {
    const named = options.find((option) =>
      plain(option)
        .split(" ")
        .some((part) => words.includes(stem(part)) && !SMALL.includes(part)),
    );
    return named ?? picked[index] ?? options[0] ?? "";
  });
  return {
    choices: chosen.filter((_, index) => index !== place),
    place: chosen[place] ?? "Anywhere",
  };
}
