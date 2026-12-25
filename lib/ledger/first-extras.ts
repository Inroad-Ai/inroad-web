import { EXTRAS, INFO } from "./data";
import type { Extras, Item, PipelineKey } from "./types";

const nextUp = (pipeline: PipelineKey): Extras["next"] => [
  {
    when: "Tomorrow, 08:00",
    title:
      pipeline === "map"
        ? "What changed, if anything did"
        : `New ${INFO[pipeline].unit}, if any fit`,
    detail: "We stay quiet when nothing fits",
    label: "Change the time",
    action: { kind: "setting", index: 1 },
  },
];

const QUESTIONS: Record<PipelineKey, Extras["questions"]> = {
  find: [
    {
      ask: "Do you give a free trial?",
      why: "People often ask before they answer",
      choices: ["Yes, two weeks", "No"],
    },
    {
      ask: "Who is your happiest customer?",
      why: "We can name them when you allow it",
      choices: ["Name them", "Nobody yet"],
    },
    {
      ask: "Which countries can you serve?",
      why: "Then we look only there",
      choices: ["Anywhere", "Name the countries"],
    },
  ],
  job: [
    { ask: "Can you move for a job?", why: "Then we can show more jobs", choices: ["Yes", "No"] },
    ...EXTRAS.job.questions.slice(1),
  ],
  meet: [
    {
      ask: "What can you help others with?",
      why: "People answer more when you offer something",
      choices: ["Tell us what", "Nothing yet"],
    },
    ...EXTRAS.meet.questions.slice(1, 2),
    {
      ask: "Do you want to start something?",
      why: "It changes who we look for",
      choices: ["Maybe", "No, only learn"],
    },
  ],
  map: [
    ...EXTRAS.map.questions.slice(0, 1),
    {
      ask: "Which country matters most?",
      why: "We put it first when we count",
      choices: ["Name the country", "All the same"],
    },
    {
      ask: "Do you want to sell or to learn?",
      why: "It changes what we look for",
      choices: ["Learn", "Find a job there"],
    },
  ],
};

const APPS: Partial<Record<PipelineKey, Record<string, string>>> = {
  find: { Slack: "An answer reaches you the minute it comes" },
  job: {
    LinkedIn: "Some jobs only take applications there",
    Notion: "Your notes about each job in one place",
  },
  meet: {
    LinkedIn: "Some people are easiest to reach there",
    "Google Calendar": "We offer only times you have free",
  },
};

const PORTFOLIO = "Portfolio link";

/** How many jobs of this list miss only a portfolio link. Home says one number everywhere. */
function askedFor(items: Item[]): string {
  const jobs = items.filter((item) => item.missing === PORTFOLIO).length;
  if (!jobs) return "";
  return jobs === 1 ? "One good job asks for it" : `${jobs} good jobs ask for it`;
}

/** What Home, Rules and Connections add in a new account, without what only the example did. */
export function firstExtras(pipeline: PipelineKey, items: Item[]): Extras {
  const extras = EXTRAS[pipeline];
  const why = askedFor(items);
  return {
    ...extras,
    next: nextUp(pipeline),
    questions: QUESTIONS[pipeline].flatMap((question) => {
      if (!question.ask.includes("portfolio link")) return [question];
      return why ? [{ ...question, why }] : [];
    }),
    connections: extras.connections.map((app) => ({
      ...app,
      why: APPS[pipeline]?.[app.name] ?? app.why,
    })),
    beforeAfter: [],
  };
}
