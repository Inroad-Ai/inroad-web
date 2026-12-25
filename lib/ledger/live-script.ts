import type { PipelineKey } from "./types";

/** Seconds from the start of a run. */
export interface LaterSpan {
  start: number;
  length: number;
  now: string;
}

export interface LiveScript {
  /** What each helper does after the first minute, in the order of the helpers. */
  later: LaterSpan[][];
  /** What each helper says when its work is over. */
  finished: string[];
  /** The page being read in the second half of the run. */
  nextPage: { source: string; before: string; mark: string; after: string };
  /** What is learned about the last one found. */
  last: { why: string; fit: string };
  read: string;
  start: string;
  sampleOrder: string;
}

export const RUN_LENGTH = 120;
export const SECOND_PAGE_AT = 74;
/** The first spans end here, and the first helper goes on at once, so somebody always works. */
export const SECOND_PART_AT = 56;
/** When each find shows up: name, then the reason, then how well it fits. */
export const FOUND_AT = [
  { name: 18, why: 26, fit: 32 },
  { name: 34, why: 42, fit: 50 },
  { name: 48, why: 68, fit: 80 },
];

export const LIVE_SCRIPT: Record<PipelineKey, LiveScript> = {
  find: {
    later: [
      [{ start: 56, length: 28, now: "Reading Cedar Mobile" }],
      [{ start: 60, length: 34, now: "Reading the help page of Cedar Mobile" }],
      [{ start: 66, length: 26, now: "Looking for the head of support" }],
      [{ start: 88, length: 14, now: "Checking ruth@cedar.example" }],
      [{ start: 92, length: 28, now: "Writing to Ruth at Cedar Mobile" }],
    ],
    finished: [
      "Read 9 company pages",
      "Read 14 pages",
      "Found 3 people to write to",
      "2 addresses work",
      "3 emails wait for you",
    ],
    nextPage: {
      source: "cedarmobile.example, help",
      before: "Our new assistant answers first.",
      mark: "A person checks every tenth chat",
      after: "so we can make it better.",
    },
    last: { why: "New assistant, checked by hand", fit: "Good" },
    read: "Read 9 company pages",
    start: "Look for companies now",
    sampleOrder: "Skip hotels",
  },
  job: {
    later: [
      [{ start: 56, length: 28, now: "Reading a post from Maple Street Bank" }],
      [{ start: 58, length: 36, now: "Comparing Maple Street Bank with your resume" }],
      [{ start: 70, length: 22, now: "Looking for the head of design" }],
      [{ start: 82, length: 20, now: "Resume for Bluebird Hotels" }],
      [{ start: 92, length: 28, now: "Writing a note to Bluebird Hotels" }],
    ],
    finished: [
      "Read 7 job posts",
      "Compared 7 jobs with your resume",
      "Found 2 people who hire",
      "2 resumes are ready",
      "3 notes wait for you",
    ],
    nextPage: {
      source: "maplestreet.example, careers",
      before: "This summer you will",
      mark: "draw and test one screen each week",
      after: "with our app team.",
    },
    last: { why: "One screen each week, paid", fit: "Fits most" },
    read: "Read 7 job posts",
    start: "Look for jobs now",
    sampleOrder: "Skip banks",
  },
  meet: {
    later: [
      [{ start: 56, length: 28, now: "Reading a post by Ola Berg" }],
      [{ start: 60, length: 32, now: "Podcast, minute 27 of 32" }],
      [{ start: 66, length: 26, now: "Ola Berg: heat pumps and sensors" }],
      [{ start: 90, length: 10, now: "Checking who wants no messages" }],
      [{ start: 92, length: 28, now: "Writing to Grace Lin" }],
    ],
    finished: [
      "Read 11 posts and pages",
      "Heard one podcast to the end",
      "Found what you share with 3 people",
      "2 people left out",
      "3 messages wait for you",
    ],
    nextPage: {
      source: "Post by Ola Berg",
      before: "We have two years of heat data and",
      mark: "nobody who can tell us which readings are wrong",
      after: ". Who has done this?",
    },
    last: { why: "Needs help with wrong readings", fit: "You can help" },
    read: "Read 11 posts and one podcast",
    start: "Look for people now",
    sampleOrder: "Skip people in batteries",
  },
  map: {
    later: [
      [{ start: 56, length: 30, now: "Reading the news about Lumen Sleep" }],
      [{ start: 60, length: 34, now: "9 of 12 pages read" }],
      [{ start: 66, length: 24, now: "Remote monitoring: 14" }],
      [{ start: 84, length: 16, now: "Comparing two sources" }],
      [{ start: 96, length: 24, now: "Drawing the part for remote monitoring" }],
    ],
    finished: [
      "Read the register and 31 news pages",
      "12 of 12 pages read",
      "Counted every part twice",
      "1 fact to look at",
      "Your map is up to date",
    ],
    nextPage: {
      source: "lumensleep.example, for hospitals",
      before: "Hospitals",
      mark: "rent the device by the month",
      after: "and give it back at any time.",
    },
    last: { why: "Hospitals rent it by the month", fit: "Remote monitoring" },
    read: "Read 12 price pages",
    start: "Check for changes now",
    sampleOrder: "Skip sleep",
  },
};
