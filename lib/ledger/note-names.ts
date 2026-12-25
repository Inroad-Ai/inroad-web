import type { PipelineKey } from "./types";

export interface NoteNames {
  title: string;
  lead: string;
  rows: { name: string; reason: string }[];
  /** Said under the names, so it is clear what happens next. */
  after: string;
}

/** The companies or people behind a notification that only gives a number. */
export const NOTE_NAMES: Partial<Record<PipelineKey, Record<string, NoteNames>>> = {
  find: {
    "two-companies-left-your-list": {
      title: "Two companies left your list",
      lead: "Both closed the chat on their website, so there are no AI answers for you to check.",
      rows: [
        {
          name: "Wrenfield Garden",
          reason: "Their chat page is gone since Thursday. They only answer by phone now",
        },
        {
          name: "Tollgate Cycles",
          reason: "They wrote that the chat stops on 1 January. Email is all that is left",
        },
      ],
      after: "You wrote to neither of them. If a chat opens again, the company comes back.",
    },
  },
  meet: {
    "two-new-people-fit": {
      title: "Two new people fit",
      lead: "Both ask for help with data, and that is what you do.",
      rows: [
        { name: "Yusuf Demir", reason: "Founder of Windward. Works with weather data" },
        { name: "Grace Lin", reason: "Founder of Loop Battery. Asks for data people in a post" },
      ],
      after: "We write a message only when you ask. You read it first.",
    },
  },
};

/** Notifications about one thing on the list open exactly that thing. */
const ABOUT_ITEM: Partial<Record<PipelineKey, Record<string, string>>> = {
  job: { "harbor-health-opened-an-internship": "Harbor Health" },
  map: { "beacon-heart-is-new": "Beacon Heart" },
};

export const namesBehind = (pipeline: PipelineKey, id: string) => NOTE_NAMES[pipeline]?.[id];
export const itemBehind = (pipeline: PipelineKey, id: string) => ABOUT_ITEM[pipeline]?.[id] ?? "";
