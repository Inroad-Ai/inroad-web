import type { PipelineKey } from "./types";

/** The same totals as the report, split by the week or quarter they happened in. */
export interface ReportSplit {
  /** For each reason and each week: how many were sent, how many answered. */
  reasons: Record<string, [number, number][]>;
  /** The week each answer came in. */
  answeredIn: Record<string, number>;
  leftOut: Record<string, number[]>;
}

export const SPLIT: Record<PipelineKey, ReportSplit> = {
  find: {
    reasons: {
      "Refund or complaint problem": [
        [0, 0],
        [0, 0],
        [2, 2],
      ],
      "New AI agent": [
        [0, 0],
        [2, 1],
        [1, 0],
      ],
      "Hiring for support": [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      "Moved to a new tool": [
        [0, 0],
        [1, 0],
        [1, 0],
      ],
    },
    answeredIn: { "Saltbox Retail": 1, "Kestrel Travel": 2, "Harbor Health": 2, "Juniper Bank": 2 },
    leftOut: {
      "No AI agent": [38, 41, 42],
      "Too small": [15, 14, 15],
      "Already a rival tool": [5, 6, 7],
      "Where you do not sell": [4, 4, 3],
    },
  },
  job: {
    reasons: {
      "One project, one result": [
        [0, 0],
        [1, 1],
        [2, 1],
      ],
      "A line from their job post": [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      "Your degree first": [
        [0, 0],
        [1, 0],
        [1, 0],
      ],
    },
    answeredIn: { "Beacon Maps": 1, "Quayside Tools": 2, "Saffron Health": 2 },
    leftOut: {
      "Asks for two years of work": [9, 10, 10],
      "Not remote, not Lahore": [4, 4, 4],
      "Not open to students": [2, 1, 3],
      "Already closed": [1, 1, 1],
    },
  },
  meet: {
    reasons: {
      "You can help them": [
        [0, 0],
        [0, 0],
        [1, 1],
      ],
      "Same problem": [
        [0, 0],
        [1, 1],
        [2, 1],
      ],
      "Same city": [
        [0, 0],
        [1, 1],
        [0, 0],
      ],
      "Same event": [
        [0, 0],
        [1, 0],
        [1, 0],
      ],
    },
    answeredIn: { "Hana Yousaf": 1, "Jonas Weber": 1, "Rafael Lima": 2, "Daniel Osei": 2 },
    leftOut: {
      "Not a founder": [16, 17, 19],
      "Nothing in common": [10, 10, 11],
      "Asks not to be contacted": [4, 5, 5],
      "No way to reach them": [3, 3, 3],
    },
  },
  map: {
    reasons: {},
    answeredIn: {},
    leftOut: {
      "Company websites": [38, 41, 49, 58],
      News: [14, 17, 19, 24],
      Registers: [12, 12, 13, 15],
      "People you asked": [0, 0, 1, 3],
    },
  },
};
