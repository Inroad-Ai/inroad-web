import type { LandingPipeline } from "./landing-copy";

/** What the five "How it works" screens show for one goal. All of it is invented. */
export interface StepExample {
  asked: string;
  understood: [label: string, value: string][];
  matches: { name: string; why: string; score: number }[];
  about: string;
  quote: { before: string; marked: string; after: string; source: string };
  facts: [label: string, value: string][];
  to: string;
  message: string;
  checks: string[];
  board: { stage: string; card: string }[];
  replied: string;
}

const CHECKS = [
  "Uses a fact from their own page",
  "No numbers the evidence does not support",
  "No links, placeholders or stock phrases",
];

export const STEP_EXAMPLES: Record<LandingPipeline, StepExample> = {
  founder: {
    asked: "fernlight.example. I want my first ten customers.",
    understood: [
      ["Product", "Testing for AI assistants"],
      ["Who buys", "Heads of support"],
      ["Where", "Worldwide"],
      ["Leave out", "Agencies"],
    ],
    matches: [
      { name: "Larkspur Hotels", why: "Hiring someone to check AI answers by hand", score: 91 },
      { name: "Harbor Health", why: "Its assistant now answers patients", score: 84 },
      { name: "Kestrel Travel", why: "Added an AI agent to live chat", score: 78 },
    ],
    about: "Hotel group with an AI assistant for guests",
    quote: {
      before: "You will",
      marked: "check the assistant's answers by hand",
      after: "each morning.",
      source: "Job post, 18 Dec",
    },
    facts: [
      ["Uses", "An assistant for guest questions"],
      ["Recent", "4,000 questions a week, 9 Dec"],
      ["Not found", "No public budget"],
    ],
    to: "Tomas Berg, Head of Support",
    message:
      "Hi Tomas, your job post says someone will check your assistant's answers by hand each morning. Fernlight replays each answer step by step, so that takes minutes. Want to see it on ten of your own?",
    checks: CHECKS,
    board: [
      { stage: "Found", card: "Kestrel Travel" },
      { stage: "Sent", card: "Harbor Health" },
      { stage: "Replied", card: "Larkspur Hotels" },
    ],
    replied: "Tomas replied. Follow-ups are stopped.",
  },
  job_seeker: {
    asked: "Final year design student in Lahore. I want my first product design internship.",
    understood: [
      ["Roles", "Product design intern"],
      ["Where", "Lahore, or remote"],
      ["Skills", "User tests, booking flows"],
      ["Leave out", "Gambling companies"],
    ],
    matches: [
      { name: "Quayside Tools", why: "Booking page work, same as your project", score: 91 },
      { name: "Juniper Pay", why: "Asks for user tests, you ran two", score: 83 },
      { name: "Saffron Health", why: "Clinic software, remote", score: 76 },
    ],
    about: "Booking software for small venues",
    quote: {
      before: "You will",
      marked: "redesign our booking page",
      after: "with one engineer.",
      source: "Job post, 16 Dec",
    },
    facts: [
      ["Hiring", "Design intern, two engineers"],
      ["Recent", "New booking widget in November"],
      ["Not found", "No public funding news"],
    ],
    to: "Mara Lindqvist, Design Lead",
    message:
      "Hi Mara, your post says the intern will redesign the booking page with one engineer. Last spring I redesigned a clinic booking app in a team of three. Could I walk you through it?",
    checks: [...CHECKS, "Does not ask for a job or a referral"],
    board: [
      { stage: "Researched", card: "Saffron Health" },
      { stage: "Contacted", card: "Juniper Pay" },
      { stage: "Responded", card: "Quayside Tools" },
    ],
    replied: "Mara replied. Follow-ups are stopped.",
  },
  meet_people: {
    asked: "Founders working on climate. I am a data engineer and want to learn.",
    understood: [
      ["Who", "Founders in climate"],
      ["Why", "To learn how they work"],
      ["You bring", "Five years of data work"],
      ["Where", "Anywhere"],
    ],
    matches: [
      { name: "Ines Calder", why: "Her team has a data problem you know", score: 90 },
      { name: "Daniel Osei", why: "Writes about sensors, as you do", score: 82 },
      { name: "Mei Tanaka", why: "Says she is open to a talk", score: 75 },
    ],
    about: "Founder, Saltmarsh Carbon",
    quote: {
      before: "We spend",
      marked: "two days a week cleaning sensor data",
      after: "before we can use it.",
      source: "Her talk, 14 Nov",
    },
    facts: [
      ["Works on", "Measuring carbon in soil"],
      ["Open to", "Data people who care about soil"],
      ["Not found", "No public email address"],
    ],
    to: "Ines Calder, Founder",
    message:
      "Hi Ines, you said your team spends two days a week cleaning sensor data. I have worked on that problem for five years. Could we talk for twenty minutes?",
    checks: CHECKS,
    board: [
      { stage: "Found", card: "Mei Tanaka" },
      { stage: "Contacted", card: "Daniel Osei" },
      { stage: "Replied", card: "Ines Calder" },
    ],
    replied: "Ines replied. Follow-ups are stopped.",
  },
  explore: {
    asked: "Health tech. Which parts are growing?",
    understood: [
      ["Market", "Health tech"],
      ["Question", "Which parts are growing"],
      ["Where", "Worldwide"],
      ["You are", "In marketing"],
    ],
    matches: [
      { name: "Clearwell Clinics", why: "Remote monitoring, pays per patient", score: 88 },
      { name: "Pulsebridge", why: "Remote monitoring, sells to clinics", score: 81 },
      { name: "Saffron Health", why: "Clinic software", score: 74 },
    ],
    about: "Clinics that watch patients at home",
    quote: {
      before: "From September, clinics",
      marked: "pay for each patient watched",
      after: "instead of a fixed fee.",
      source: "Their pricing page",
    },
    facts: [
      ["Growing", "Remote monitoring"],
      ["Changed", "How clinics pay, in September"],
      ["Not found", "No public patient numbers"],
    ],
    to: "Farah Nadeem, Head of Growth",
    message:
      "Hi Farah, your clinics moved to paying per patient in September. I want to understand what is really growing. What changed for you?",
    checks: CHECKS,
    board: [
      { stage: "Found", card: "Saffron Health" },
      { stage: "Contacted", card: "Pulsebridge" },
      { stage: "Replied", card: "Clearwell Clinics" },
    ],
    replied: "Farah replied. Follow-ups are stopped.",
  },
};
