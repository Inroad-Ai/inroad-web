import { INFO } from "./data";
import type { SetupStep } from "./routes";
import { isExample } from "./setup-facts";
import { guessPipeline } from "./setup-guess";
import { rowFacts } from "./setup-letters";
import { FILTERS, keywords, wordsUnknown } from "./setup-rows";
import { factValue, resultRows } from "./setup-run";
import type { Letter, Run } from "./setup-run";
import { readWish } from "./setup-rewrite";
import type { OpenLetter } from "./setup-deliver";
import type { PipelineKey } from "./types";

export interface SetupAnswer {
  text: string;
  /** A change the answer offers. Nothing changes until it is pressed. */
  offer?: { label: string; run?: Partial<Run>; letter?: Partial<Letter> };
  unknown?: boolean;
}

interface About {
  pipeline: PipelineKey;
  step: SetupStep;
  run: Run;
  open: OpenLetter;
}

const NARROW: Record<PipelineKey, { ask: string; part: Partial<Run>; label: string }> = {
  find: {
    ask: "Leave out big companies",
    part: { first: "50 to 500 people" },
    label: "Show 50 to 500 people only",
  },
  job: { ask: "Leave out part time jobs", part: { off: [1] }, label: "Leave out part time" },
  meet: {
    ask: "Only people who just started",
    part: { first: "Just started" },
    label: "Show people who just started",
  },
  map: {
    ask: "Only companies that raised money",
    part: { first: "Money raised" },
    label: "Show companies that raised money",
  },
};

export const readyQuestions = (pipeline: PipelineKey, step: SetupStep): string[] =>
  ({
    say: ["What can you do for me?", "Which pipeline fits me?", "Is my data private?"],
    live: ["Why did you pick these?", NARROW[pipeline].ask, "Explain this in simple words"],
    first: ["Why this person?", "Is this true?", "Make it sound like me"],
  })[step];

const PRIVATE =
  "Yes. What you type and add is used for your own pipelines only. In this preview everything stays in this browser. You can delete it all in Settings.";

function aboutResults({ pipeline, run }: About): string {
  const rows = resultRows(pipeline, run);
  const top = rows[0];
  const { unit, facts } = INFO[pipeline];
  const [first, second] = [0, 1].map((index) => factValue(pipeline, run, index));
  const known = `“${first}” and “${second}”`;
  if (top === undefined) return `Nothing fits ${known} yet, so the list is empty.`;
  const { about, why } = rowFacts(pipeline, top);
  if (!isExample(pipeline, run))
    return `These are example results. This preview does not search for “${first}” yet. In the example, ${about} is first because of this: ${why.toLowerCase()}.`;
  return `We compared public pages with what we know: ${facts[0]?.label.toLowerCase()} and ${facts[1]?.label.toLowerCase()}, ${known}. ${rows.length} ${unit} fit. ${about} is first because of this: ${why.toLowerCase()}.`;
}

function aboutPerson({ pipeline, open }: About): string {
  const { why, about } = rowFacts(pipeline, open.row);
  if (!open.draft) return `We found ${about}, but too little to write a good message.`;
  const { to, role, emailNote } = open.draft;
  return `${to} is ${role}. We chose ${about} because of this: ${why.toLowerCase()}. ${emailNote}.`;
}

function aboutTruth({ open }: About): string {
  const proofs = open.draft?.groups.flatMap((group) => group.proofs) ?? [];
  if (!proofs.length) return "There is no message yet, so there is nothing to check.";
  const plain = open.text?.lines.filter((entry) => !entry.proofId).length ?? 0;
  const list = proofs.map((entry) => `${entry.id}: ${entry.source}`).join(". ");
  const own =
    plain === 1
      ? "One line has no mark, because it is your own question."
      : `${plain} lines have no mark, because they are your own words.`;
  return `Each marked line repeats something we read. ${list}. ${plain ? own : ""}`.trim();
}

/** Answers a question about the setup screen that is open, from what is really on it. */
export function answerSetup(question: string, about: About): SetupAnswer {
  const { pipeline, step, run, open } = about;
  const text = question.trim().toLowerCase();
  const narrow = NARROW[pipeline];
  if (/privat|my data|delete|who can see/.test(text)) return { text: PRIVATE };
  if (/send.*(yourself|by itself|automatic|without)|do you send/.test(text))
    return { text: "No. You read every message and press send. Nothing goes out before that." };
  if (/password|sign in|log in/.test(text))
    return { text: "There is no password. You use Google, or a link we email to you." };
  if (/what can you do|how does (this|it) work/.test(text))
    return {
      text: "We do four things: find customers, find a job, find people worth meeting, and explain a market. You say what you want, we read public pages, and you get a list with a first message already written.",
    };
  if (/which pipeline/.test(text)) {
    const guess = guessPipeline(run.text) ?? pipeline;
    return {
      text: `Type your wish in the box and we pick one for you. ${INFO[guess].name} is the one we would open now. ${INFO[guess].oneLine} You can change it with one tap.`,
    };
  }
  if (step === "first" && /sound like me|like me/.test(text))
    return {
      text: "We can open with a friendly line and keep every fact as it is. You see it before anything goes out.",
      offer: { label: "Make it warmer", letter: { tone: "Warmer", edited: null } },
    };
  if (step === "first" && /true|source|proof|sure/.test(text)) return { text: aboutTruth(about) };
  if (step === "first" && /why|who/.test(text)) return { text: aboutPerson(about) };
  if (step === "live" && text === narrow.ask.toLowerCase()) {
    const rows = resultRows(pipeline, { ...run, ...narrow.part }).length;
    return {
      text: `${rows} of ${resultRows(pipeline, run).length} ${INFO[pipeline].unit} would stay.`,
      offer: { label: narrow.label, run: narrow.part },
    };
  }
  if (step === "live" && /simple words|explain|what is this/.test(text))
    return {
      text: `We look for ${INFO[pipeline].unit} that fit what you asked. Each line says who it is, why it fits and how to reach them. On the left you see what we know about you. If something there is wrong, change it and the list follows.`,
    };
  if (step === "live" && /why|pick|choose|chose/.test(text)) return { text: aboutResults(about) };
  if (step === "first" && open.text) {
    const wish = readWish(question, open.text.lines);
    if (wish.kind === "add")
      return {
        text: `We would add this line: “${wish.line}”`,
        offer: { label: "Add it", letter: { added: [...open.letter.added, wish.line] } },
      };
    if (wish.kind === "tone")
      return {
        text: "We can do that and keep every fact as it is.",
        offer: { label: "Change it", letter: { tone: wish.tone, edited: null } },
      };
    if (wish.kind === "subject")
      return {
        text: `The subject would be “${wish.subject}”.`,
        offer: { label: "Change the subject", letter: { subject: wish.subject } },
      };
  }
  const words = text.replace(/^(only|show( me)?|look for|find)\s+/, "");
  const place = FILTERS[pipeline].places.find((name) => words.includes(name.toLowerCase()));
  if (step === "live" && !place && keywords(words).length && !wordsUnknown(pipeline, words)) {
    const rows = resultRows(pipeline, { ...run, words }).length;
    return {
      text: `${rows} of ${resultRows(pipeline, run).length} ${INFO[pipeline].unit} mention that.`,
      offer: { label: "Show only those", run: { words } },
    };
  }
  return {
    text: "We cannot answer that from this screen. We keep your question and answer it on the Ask InRoad page.",
    unknown: true,
  };
}
