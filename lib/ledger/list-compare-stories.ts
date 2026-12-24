import type { PipelineKey } from "./types";

export interface CompareRow {
  question: string;
  answers: string[];
  /** The places of the best answers, from 0. Empty when they are equal. */
  best: number[];
}
export interface Comparison {
  title: string;
  items: number[];
  rows: CompareRow[];
  /** The place of the one to start with, from 0. */
  winner: number;
  why: string;
  /** Words on the button. Without them it names the usual next step. */
  button?: string;
  /** The message the button opens instead of the usual next step. */
  message?: string;
}

const row = (question: string, answers: string[], best: number): CompareRow => ({
  question,
  answers,
  best: best < 0 ? [] : [best],
});

/** The comparisons somebody wrote with care. Other picks are compared from the list data. */
export const COMPARE_STORIES: Record<PipelineKey, Comparison> = {
  find: {
    title: "Who should you write to first?",
    items: [4, 5, 10],
    rows: [
      row(
        "Do they need it now?",
        [
          "New head of support this month",
          "Complaints three times this week",
          "Hiring four people to read chats",
        ],
        0,
      ),
      row(
        "Can they pay?",
        [
          "2,100 people, spends on tools",
          "3,000 people, budget in spring",
          "2,600 people, paying four salaries",
        ],
        1,
      ),
      row(
        "Who decides?",
        [
          "Elena Ruiz, new in the job",
          "Hugo Lind, needs a second yes",
          "Owen Price, decides alone",
        ],
        2,
      ),
      row(
        "Can you reach them?",
        ["Email on their website", "Email checked today", "Email on their website"],
        2,
      ),
      row("Do they use your tools?", ["We do not know yet", "Zendesk", "Intercom"], 2),
      row(
        "How long will it take?",
        ["About five weeks", "About eight weeks", "About three weeks"],
        2,
      ),
    ],
    winner: 2,
    why: "They already pay four people to do by hand what your product does.",
    button: "Read the email to Owen",
  },
  job: {
    title: "Which one is best for you?",
    items: [3, 1, 2],
    rows: [
      row(
        "What will you do?",
        ["Maps for people who walk", "A phone app for sending money", "Booking for patients"],
        1,
      ),
      row("Who do you learn from?", ["Two designers", "One design manager", "Four designers"], 2),
      row("Is it paid?", ["Yes, in the offer", "Yes, amount not listed", "Yes, in the post"], 0),
      row("Where?", ["Remote", "Remote", "Remote, one week on site"], 0),
      row(
        "How sure is it?",
        ["They made an offer", "You did not send yet", "Interview on Thursday"],
        0,
      ),
      row("When must you act?", ["Friday", "Saturday", "Thursday"], 2),
    ],
    winner: 0,
    why: "It is the only sure one. Ask for time until Monday, so you can hear from Saffron Health.",
    button: "Ask for time until Monday",
    message: "offer-week",
  },
  meet: {
    title: "Who should you meet first?",
    items: [1, 8, 10],
    rows: [
      row(
        "What do you share?",
        ["Hires a data person, you hired two", "Needs sensor advice", "Works with weather data"],
        0,
      ),
      row("Can you help them?", ["Yes, right now", "Yes, two hours", "Not sure"], 0),
      row("Do they like messages?", ["They say: write to me", "Yes, by form", "Yes, by email"], 0),
      row("Can somebody introduce you?", ["Hana can", "Nobody yet", "Nobody yet"], 0),
      row("Time difference", ["4 hours", "2 hours", "2 hours"], 1),
      row(
        "When is a good time?",
        ["This week, before they hire", "Any week", "After 15 January"],
        0,
      ),
    ],
    winner: 0,
    why: "You have done the exact thing they are about to do. Next month is too late.",
    button: "Read the message to Mei",
  },
  map: {
    title: "Who does it best?",
    items: [0, 1, 12],
    rows: [
      row("Who pays?", ["Clinics", "Clinics", "Clinics"], -1),
      row(
        "For what?",
        ["Each patient watched", "Each patient watched", "Each time a nurse steps in"],
        2,
      ),
      row(
        "How fast do they grow?",
        ["320 people, 90 new", "85 people, 30 new", "16 people, all new"],
        0,
      ),
      row("Money", ["Raised in May", "Raised in October", "Not public"], 1),
      row(
        "What is hard for them?",
        [
          "Small clinics say it costs too much",
          "They only sell to large clinics",
          "They need nurses at night",
        ],
        2,
      ),
      row(
        "What can you learn?",
        ["How to sell it small", "How to start with ten clinics", "A price people understand"],
        2,
      ),
    ],
    winner: 2,
    why: "The newest idea on your map: you pay only when it helped.",
    button: "Ask Beacon Heart why",
  },
};
