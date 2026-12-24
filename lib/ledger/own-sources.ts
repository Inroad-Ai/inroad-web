import type { PipelineKey } from "./types";

export interface Source {
  name: string;
  when: string;
  /** Words around the ones we used, from the copy we saved. */
  before: string;
  mark: string;
  after: string;
}

const source = (
  name: string,
  when: string,
  before: string,
  mark: string,
  after: string,
): Source => ({ name, when, before, mark, after });

const SITE = [
  source(
    "Your pricing page",
    "Read today, 08:10",
    "Simple prices. ",
    "From $49 a month for each AI agent.",
    " Stop any month. No card needed to try it.",
  ),
  source(
    "Your home page",
    "Read today, 08:10",
    "See what your AI agent did. ",
    "Replay every answer, step by step.",
    " Works with Zendesk and Intercom.",
  ),
  source(
    "Saltbox Retail said it in a call",
    "30 December",
    "Nora: I had three calls that week. ",
    "You had read our refund page. Nobody else did.",
    " That is why I said yes.",
  ),
];

const BY_PIPELINE: Record<PipelineKey, Source[]> = {
  find: [
    source(
      "Their news page",
      "9 December",
      "We are proud to share that ",
      "our AI assistant now answers customers in the app.",
      " It handles most delivery questions.",
    ),
    source(
      "Their job post",
      "18 December",
      "You will join a team of nine. ",
      "You will read our AI answers every day and find what went wrong.",
      " Remote or in our office.",
    ),
    source(
      "Their contact page",
      "Read today",
      "For support questions write to help. ",
      "For anything about our tools, write to the head of support.",
      " We answer within two days.",
    ),
  ],
  job: [
    source(
      "The job post",
      "16 December",
      "In this internship ",
      "you will run user tests and draw screens in Figma.",
      " You work in a team of four.",
    ),
    source(
      "Their careers page",
      "Read today",
      "We hire interns twice a year. ",
      "Send a short note and two projects. We read every one.",
      " Interviews are online.",
    ),
    source(
      "Their team page",
      "Read today",
      "Our design team is small. ",
      "Four designers, one of them started as an intern.",
      " We sit next to the engineers.",
    ),
  ],
  meet: [
    source(
      "Their talk",
      "14 November",
      "So the first year we did it by hand. ",
      "Bad sensor data cost us more time than anything else.",
      " I would do that part first now.",
    ),
    source(
      "Their website",
      "Read today",
      "Say hello. ",
      "Write to me, I read everything.",
      " It can take me a few days.",
    ),
    source(
      "Their latest post",
      "3 December",
      "A small ask. ",
      "We are about to hire our first data person and do not know what to ask.",
      " If you did this before, tell me.",
    ),
  ],
  map: [
    source(
      "Their pricing page",
      "Read today",
      "One plan. ",
      "You pay for each patient, each month.",
      " Setup is free for small clinics.",
    ),
    source(
      "Press release",
      "2 September",
      "The company said today that ",
      "employers will pay for the service from now on.",
      " Patients keep their account.",
    ),
    source(
      "Company register",
      "Read today",
      "Legal form: limited company. ",
      "Started this year. Field of work: health software.",
      " Last report: June.",
    ),
  ],
};

/** The pages behind what is on screen. `arg` is "page name|company|words" when one is meant. */
export function sourcesFor(pipeline: PipelineKey, page: string, arg = ""): Source[] {
  const [name = "", company = "", words = ""] = arg.split("|");
  const all = page === "site" ? SITE : BY_PIPELINE[pipeline];
  if (!name) return all;
  if (company) {
    return [
      source(
        `${company}, ${name.replace(/^Their /, "")}`,
        "Read today",
        "We compared this page with our last copy. New on the page: ",
        words,
        " The rest is the same.",
      ),
    ];
  }
  const told = /^(You told us|Your work)/.test(name);
  const known = all.find((entry) => entry.name === name);
  if (known) return [known];
  return [
    source(
      name,
      told ? "Kept in What InRoad knows" : "Read today",
      told ? "You said this when we talked. " : "",
      told ? "You can change it any time." : "This is the page we counted from.",
      "",
    ),
  ];
}
