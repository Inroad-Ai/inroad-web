import type { Company, IntroRequest, Person } from "../types";

export const helpersCompanies: Company[] = [];

export const helpersPeople: Person[] = [
  {
    id: "david-ahn",
    name: "David Ahn",
    headline: "Senior ML engineer. Mentors engineers moving into AI.",
    kind: "Mentor",
    city: "Lisbon",
    tz: "Europe/Lisbon",
    onInroad: true,
    goals: ["meet_people"],
    why: [
      {
        text: "He offers to mentor engineers and product people moving into AI infrastructure, which is the move you described.",
        source: "told",
        readDaysAgo: 6,
        confidence: "High",
      },
      {
        text: "He moved from backend work to ML platform in 2021 and has written about how he made the switch.",
        source: "public",
        sourceUrl: "davidahn.example/notes/moving-into-ml-platform",
        readDaysAgo: 9,
        confidence: "Medium",
      },
    ],
    talksAbout: [
      {
        daysAgo: 8,
        text: "Wrote about what a first month on an ML platform team should cover.",
        source: "public",
      },
      {
        daysAgo: 21,
        text: "Spoke on the cost of GPU scheduling at a Lisbon infrastructure meetup.",
        source: "public",
      },
      {
        daysAgo: 40,
        text: "Posted that he has two mentoring slots open this quarter.",
        source: "told",
      },
    ],
    warmPaths: [
      {
        viaName: "Hira Tariq",
        strength: "Medium",
        reason: "Hira worked with David at a previous company and follows your public writing.",
        source: "inferred",
      },
      {
        viaName: "AI Infra Meetup Lisbon",
        strength: "Weak",
        reason: "You both appear on the 2025 speaker and attendee list.",
        source: "public",
      },
    ],
  },
  {
    id: "kim-park",
    name: "Kim Park",
    headline: "Staff engineer. Reviews code and system design for early-career engineers.",
    kind: "Expert",
    city: "Seoul",
    tz: "Asia/Seoul",
    onInroad: true,
    goals: ["meet_people"],
    why: [
      {
        text: "She offers code and architecture review, which fits the service you want a second opinion on.",
        source: "told",
        readDaysAgo: 4,
        confidence: "High",
      },
      {
        text: "She maintains an open source job queue library listed in your profile.",
        source: "public",
        sourceUrl: "github.com/kimpark/queuekit",
        readDaysAgo: 12,
        confidence: "High",
      },
    ],
    talksAbout: [
      {
        daysAgo: 5,
        text: "Published a checklist for reviewing a first architecture document.",
        source: "public",
      },
      { daysAgo: 30, text: "Released a new major version of QueueKit.", source: "public" },
    ],
    warmPaths: [
      {
        viaName: "QueueKit contributors",
        strength: "Weak",
        reason: "You starred the repository. She maintains it.",
        source: "public",
      },
    ],
  },
];

/** Sara's open request. Nobody is matched until the mock panel does it. */
export const REQUESTS: IntroRequest[] = [
  {
    id: "req-sara-1",
    fromEmail: "sara@paktech.test",
    fromName: "Sara Malik",
    fromHeadline: "Associate product manager at Paktech, Islamabad",
    topic: "Introductions in AI infrastructure",
    message:
      "I am two years into product work at Paktech and want to move toward AI infrastructure products. I would value twenty minutes to ask how you made a similar move and what I should learn first.",
    why: {
      text: "Sara asked for a mentor in AI infrastructure. You offered to mentor people making that move.",
      source: "inferred",
      confidence: "High",
    },
    state: "Looking",
    sentDaysAgo: 1,
  },
];
