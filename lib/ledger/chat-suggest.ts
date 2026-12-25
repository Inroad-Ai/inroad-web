import type { PageKey, PipelineKey } from "./types";

/** Four good first questions for an empty chat, each with an icon. */
export const FIRST_QUESTIONS: Record<PipelineKey, { icon: string; question: string }[]> = {
  find: [
    { icon: "search", question: "Who should I write to first?" },
    { icon: "q", question: "Why did Tomas not answer?" },
    { icon: "task", question: "Plan my week around the calls" },
    { icon: "bars", question: "Show my replies as a chart" },
  ],
  job: [
    { icon: "search", question: "Which job should I send first?" },
    { icon: "q", question: "Why were some jobs left out?" },
    { icon: "task", question: "Practise my interview with me" },
    { icon: "bars", question: "Show my chances as a chart" },
  ],
  meet: [
    { icon: "search", question: "Who should I meet first?" },
    { icon: "q", question: "What can I offer Rafael?" },
    { icon: "task", question: "Write a thank you to Jonas" },
    { icon: "bars", question: "Show who knows whom" },
  ],
  map: [
    { icon: "search", question: "What is growing fastest?" },
    { icon: "q", question: "Who changed prices this week?" },
    { icon: "task", question: "Turn my map into three slides" },
    { icon: "bars", question: "Show price changes as a chart" },
  ],
};

/** The first day has no answers, calls or charts yet, so these ask about what is there. */
const NEW_QUESTIONS: Record<PipelineKey, { icon: string; question: string }[]> = {
  find: [
    { icon: "search", question: "Who should I write to first?" },
    { icon: "q", question: "Why were some companies left out?" },
    { icon: "filter", question: "How do we choose?" },
    { icon: "brain", question: "What do you know about me?" },
  ],
  job: [
    { icon: "search", question: "Which job should I send first?" },
    { icon: "q", question: "Why were some jobs left out?" },
    { icon: "filter", question: "How do we choose?" },
    { icon: "brain", question: "What do you know about me?" },
  ],
  meet: [
    { icon: "search", question: "Who should I meet first?" },
    { icon: "q", question: "Why were some people left out?" },
    { icon: "filter", question: "How do we choose?" },
    { icon: "brain", question: "What do you know about me?" },
  ],
  map: [
    { icon: "search", question: "What is growing fastest?" },
    { icon: "q", question: "Who pays for it?" },
    { icon: "filter", question: "How do we choose?" },
    { icon: "brain", question: "What do you know about me?" },
  ],
};
export const firstQuestions = (pipeline: PipelineKey, fresh: boolean) =>
  (fresh ? NEW_QUESTIONS : FIRST_QUESTIONS)[pipeline];

export const EARLIER: Record<PipelineKey, string[]> = {
  find: ["Why did Saltbox say yes?", "Companies like Kestrel", "What to charge a big team"],
  job: ["Is Juniper Pay a good place?", "Questions for Saffron", "Rewrite my first line"],
  meet: ["What do Hana and I share?", "Good first questions", "Who works on water?"],
  map: ["Who pays for mental health?", "Which part stands still?", "Compare two price models"],
};

const HOME = ["What should I do first?", "What changed since Friday?", "Plan my day"];
const NEW_HOME = ["What should I do first?", "What did you find today?", "Plan my day"];
const BY_PAGE: Partial<Record<PageKey, string[]>> = {
  list: ["Why is the first one first?", "Show only the best five", "What is missing in this list?"],
  write: ["Make it shorter", "Is every line true?", "Who else could I write to?"],
  reply: ["What do they really want?", "What should I not say?", "Write my answer warmer"],
  board: ["Where do I lose most?", "Who should I remind?", "What closes next?"],
  mmap: ["Why is remote monitoring growing?", "Which part is too full?", "What do small teams do?"],
  reports: ["Explain this in one line", "What should I change?", "Show it by week"],
};
/** The questions under an Ask button. Places without their own get the usual three. */
export const USUAL_QUESTIONS = [
  "Explain this in simple words",
  "What should I do about it?",
  "Show me where it comes from",
];
export const PLACE_QUESTIONS: Record<string, string[]> = {
  hero: [
    "Why is this the best next step?",
    "What happens if I wait?",
    "Give me another way to answer",
  ],
  draft: ["Why this person?", "Is every line true?", "Make it sound like me"],
  reply: ["What do they really want?", "Is my answer too long?", "What could they ask next?"],
  item: ["Explain this in two lines", "What could go wrong?", "Find more like this"],
  prep: ["Play the other side", "Which point is weakest?", "Add a short story"],
  site: ["Why does this matter?", "Show me a good example", "Write it for my site"],
  rules: ["Which rule helps most?", "Why is the first one first?", "Suggest better settings"],
};

export const pageQuestions = (page: string, fresh = false): string[] =>
  Object.entries(BY_PAGE).find(([name]) => name === page)?.[1] ?? (fresh ? NEW_HOME : HOME);
