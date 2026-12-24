import type { PipelineKey } from "./types";

type Tone = "gr" | "bl" | "am";

export const DONE_TITLE: Record<PipelineKey, string> = {
  find: "Saltbox Retail",
  job: "Beacon Maps",
  meet: "Hana Yousaf",
  map: "Your answer",
};

export const DONE_NEXT: Record<PipelineKey, string> = {
  find: "What to do now",
  job: "What do you want to say?",
  meet: "What to do now",
  map: "Use it: start another pipeline",
};

/** What each next step opens: a written letter, or a search for more of the same. */
export const DONE_STEPS: Record<
  PipelineKey,
  { letter?: string; look?: string[]; title?: string; detail?: string; label?: string }[]
> = {
  find: [
    { letter: "thanks-saltbox-retail" },
    { letter: "saltbox-quote" },
    {
      look: ["Saltbox Retail"],
      detail: "We look for shops with the same problem",
      label: "Look for them",
    },
  ],
  job: [{ letter: "offer-yes" }, { letter: "offer-question" }, { letter: "offer-week" }],
  meet: [
    { letter: "notes-hana-yousaf" },
    { letter: "thanks-hana-yousaf" },
    {
      look: ["Founders", "A city"],
      title: "Meet more people like Hana",
      detail: "Founders from your city who work on climate",
      label: "Look for them",
    },
  ],
  map: [],
};

export const CAME_OF_IT = [
  { value: "10 days", detail: "From found to yes" },
  { value: "4 messages", detail: "Two from you, two from Nora" },
  { value: "$98 a month", detail: "Two agents" },
];

export interface CheckRow {
  name: string;
  found: string;
  word: string;
  tone: Tone;
  /** Once this letter is sent, the last word changes. */
  letter?: string;
  sent?: string;
}

export const OFFER_ROWS: CheckRow[] = [
  { name: "Remote or Lahore", found: "Remote", word: "Matches", tone: "gr" },
  { name: "Starts in June", found: "1 June", word: "Matches", tone: "gr" },
  { name: "Paid", found: "PKR 90,000 a month", word: "Matches", tone: "gr" },
  { name: "Someone to learn from", found: "Two senior designers", word: "Matches", tone: "gr" },
  {
    name: "Works on a product people use",
    found: "Not said yet",
    word: "Ask them",
    tone: "am",
    letter: "offer-question",
    sent: "You asked",
  },
];

export const SURE_ROWS: CheckRow[] = [
  {
    name: "Remote monitoring grows fastest",
    found: "14 new companies, all with a link",
    word: "Sure",
    tone: "gr",
  },
  {
    name: "Clinics pay, not patients",
    found: "9 of 14 price pages, 2 people",
    word: "Sure",
    tone: "gr",
  },
  { name: "Small clinics decide in days", found: "2 people said it", word: "Likely", tone: "bl" },
  {
    name: "It keeps growing next year",
    found: "Nobody can show this yet",
    word: "Not known",
    tone: "am",
  },
];

export const PROMISES = [
  {
    name: "Send the pipeline notes",
    who: "You promised",
    state: "Five days late",
    done: false,
    letter: "notes-hana-yousaf",
  },
  { name: "Try the roof sensor", who: "You promised", state: "Done", done: true, letter: "" },
  {
    name: "Introduce you to Mei Tanaka",
    who: "Hana promised",
    state: "Done",
    done: true,
    letter: "",
  },
];

/** What the team reads, ready to paste or send. */
export const TEAM_NOTE = [
  "Saltbox Retail said yes",
  "",
  "Saltbox Retail is our first customer. Nora Fields starts with two agents, $98 a month.",
  "It took 10 days and 4 messages. Nora said: You had read our refund page. Nobody else did.",
  "",
  "Next: we send the start guide, and ask Nora for one sentence for our website.",
].join("\n");
