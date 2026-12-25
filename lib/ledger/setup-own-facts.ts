import { INFO, STATES } from "./data";
import { toYou } from "./setup-ask-line";
import { factAt, isExample } from "./setup-facts";
import { mapParts } from "./setup-map";
import {
  aboutMeLine,
  productLine,
  proofLine,
  questionLine,
  quoteOf,
  reasonLine,
} from "./setup-own-lines";
import type { Run } from "./setup-run";
import { saidFacts } from "./setup-said";
import type { Draft, DraftLine, PipelineKey, Proof } from "./types";

interface Edit {
  /** The words of a line after the change. Empty leaves the line out. */
  line: (entry: DraftLine) => string;
  subject?: string;
  /** What the person said about themselves, in the place of our example. */
  own?: Pick<Proof, "quote" | "source">;
  quote?: (proof: Proof) => string;
  /** A line of their own before the closing question, with its proof. */
  extra?: { line: string; proof: Proof };
  /** Their own question. It takes the place of ours, so a message asks one thing. */
  ask?: DraftLine;
}
type Changed = (index: number) => string | undefined;
interface Asked {
  run: Run;
  changed: Changed;
  source: (index: number) => string;
  draft: Draft;
}

const OWN = /^[FY]\d$/;
const same = (one: string, two: string) => one.trim().toLowerCase() === two.trim().toLowerCase();

/** What the person typed or put in the place of our example. Nothing when it still says the same. */
export function changedFact(pipeline: PipelineKey, run: Run, index: number): string | undefined {
  const said = isExample(pipeline, run) ? undefined : saidFacts(pipeline, run.text)[index];
  const mine = (run.facts[index] ?? said)?.trim();
  return mine && !same(mine, INFO[pipeline].facts[index]?.value ?? "") ? mine : undefined;
}

/** The fact that says who the person is: the product, the best proof, or what they do. */
const WHO_FACT: Record<PipelineKey, number> = { find: 0, job: 2, meet: 1, map: 2 };

/** True when what the person asked for is not our example, so nothing about our example is theirs. */
export const asksOwn = (pipeline: PipelineKey, run: Run) =>
  !isExample(pipeline, run) || changedFact(pipeline, run, WHO_FACT[pipeline]) !== undefined;

const RESULT_WORDS: Partial<Record<PipelineKey, { fact: number; text: Record<string, string> }>> = {
  job: {
    fact: 2,
    text: {
      "Booking page work, same as your project": "Booking page work",
      "Asks for user tests, you ran two": "Asks for user tests",
    },
  },
  meet: {
    fact: 1,
    text: {
      "Built the same data pipeline as you": "Built a data pipeline",
      "Also from Karachi": "Makes roofs that keep homes cool",
      "Spoke at the event you joined": "Speaks at events about climate",
      "Went to your university": "Left a safe job to build",
    },
  },
};

/** The words of a result without any likeness to our example person. */
export const plainWords = (pipeline: PipelineKey, text: string): string =>
  RESULT_WORDS[pipeline]?.text[text] ?? text;

/** The words of a result, without a likeness to a fact that the person changed. */
export function resultWords(pipeline: PipelineKey, run: Run, text: string): string {
  const known = RESULT_WORDS[pipeline];
  if (!known) return text;
  return !isExample(pipeline, run) || changedFact(pipeline, run, known.fact)
    ? plainWords(pipeline, text)
    : text;
}

/** What a job asks for, and how we know that the person has it. */
const JOB_ASKS: Record<string, { fact: number; asks: string; has: RegExp }> = {
  "Quayside Tools": { fact: 2, asks: "Booking page work", has: /book/i },
  "Juniper Pay": { fact: 2, asks: "User tests", has: /test/i },
  "Saffron Health": { fact: 2, asks: "Clinic work", has: /clinic|health|patient/i },
  "Beacon Maps": { fact: 3, asks: "Figma", has: /figma/i },
};

/** The cells of a result. What was missing follows the facts that the person changed. */
export function resultCells(pipeline: PipelineKey, run: Run, row: number): string[] {
  const cells = INFO[pipeline].rows[row] ?? [];
  const known = pipeline === "job" ? JOB_ASKS[cells[1] ?? ""] : undefined;
  const mine = known && changedFact(pipeline, run, known.fact);
  const missing = known && mine && !known.has.test(mine) ? known.asks : "Nothing";
  return cells.map((text) => (text === "Nothing" ? missing : resultWords(pipeline, run, text)));
}

const TALK = "Could we talk for fifteen minutes?";

function findEdit({ run, changed, source, draft }: Asked): Edit | null {
  const product = changed(0);
  if (!product && isExample("find", run)) return null;
  const about = draft.role.split(", ").at(-1) ?? draft.to;
  return {
    subject: /^Checking/.test(draft.subject) ? `A question for ${about}` : draft.subject,
    own: product ? { quote: quoteOf(product), source: source(0) } : undefined,
    line: ({ text, proofId }) => {
      if (proofId === "F1") return product ? productLine(product) : "";
      if (proofId === "F2") return "";
      if (proofId || !text.endsWith("?")) return text;
      return product ? "Would you like to see how it works?" : "How do you do this today?";
    },
  };
}

function jobEdit({ run, changed, source, draft }: Asked): Edit | null {
  const [where, best, tools] = [changed(1), changed(2), changed(3)];
  const example = isExample("job", run);
  if (!where && !best && !tools && example) return null;
  const other = Boolean(best) || !example;
  const about = draft.role.split(", ").at(-1) ?? draft.to;
  const gone = [
    ...((tools ? !/figma/i.test(tools) : !example) ? [", and so am I."] : []),
    ...(where && !/remote|any/i.test(where) ? [", which suits me."] : []),
    ...(other ? [", and that is the work I know best."] : []),
  ];
  return {
    subject:
      other && /one test/.test(draft.subject) ? `Your internship at ${about}` : draft.subject,
    own: best ? { quote: quoteOf(best), source: source(2) } : undefined,
    line: ({ text, proofId }) => {
      if (other && proofId === "Y1") return best ? proofLine(best) : "";
      if (other && (proofId === "Y2" || /after a test|date button|patients/i.test(text))) return "";
      if (other && /^Could I show you/.test(text))
        return best ? "Could I tell you more about it?" : TALK;
      return gone.reduce((kept, tail) => kept.replace(tail, "."), text);
    },
  };
}

const OWN_WORK: Record<string, string> = {
  "You built a data pipeline like the one I worked on.":
    "I read about the data pipeline you built.",
  "You share your forest data openly, and I have used it.": "You share your forest data openly.",
  "I am from Karachi too, and I follow what you build at Coolroof.":
    "I follow what you build at Coolroof.",
};
function meetEdit({ run, changed, source }: Asked): Edit | null {
  const me = changed(1);
  const typed = changed(2);
  const why = typed && !STATES.meet.noSite.choices.some((name) => same(name, typed)) ? typed : "";
  const own = !isExample("meet", run);
  if (!me && !why && !own) return null;
  return {
    own: me ? { quote: quoteOf(me), source: source(1) } : undefined,
    quote: ({ quote }) => (me || own ? plainWords("meet", quote) : quote),
    extra: why
      ? {
          line: toYou(reasonLine(why)),
          proof: { id: "Y2", title: "Why you write", quote: quoteOf(why), source: source(2) },
        }
      : undefined,
    line: ({ text, proofId }) => {
      if (why && !proofId && text.endsWith("?")) return TALK;
      if (!me && !own) return text;
      if (proofId === "Y1") return me ? aboutMeLine(me) : "";
      if (/data people|numbers from sensors/.test(text) && !/data/i.test(me ?? "")) return "";
      if (/^(Would the questions help|Would that help)/.test(text))
        return "Could I ask you three short questions?";
      return OWN_WORK[text] ?? text;
    },
  };
}

const MAP_NOTE = /^(.+) is one of 14 companies I follow in health tech\. My note about you says:/;
function mapEdit({ run, changed, source }: Asked): Edit | null {
  const [industry, question, me, growing] = [changed(0), changed(1), changed(2), changed(4)];
  const parts = mapParts(run);
  const [first] = parts;
  const all = parts.reduce((sum, part) => sum + part.count, 0);
  const narrow = first !== undefined && first.count !== INFO.map.parts?.[0]?.count;
  const other = industry !== undefined && !/health|medic|clinic|care/i.test(industry);
  const example = isExample("map", run);
  if (!question && !me && !growing && !narrow && !other && example) return null;
  const who = me ? aboutMeLine(me) : example ? "I work in marketing." : "";
  const asks = (text: string) => {
    const tail = /want to ((?:understand|know) .+)$/.exec(text)?.[1];
    return example && tail ? `I want to ${tail}` : "";
  };
  const quote = [
    me ? quoteOf(me) : example ? "Works in marketing." : "",
    question ? questionLine(question) : example ? "Wants to know what is growing." : "",
  ];
  const counts = (text: string) => {
    if (/14 of 41|^Nine of the 14/.test(text) && (other || growing)) return "";
    if (narrow && /companies like yours/.test(text)) return "";
    const plain = example ? text : text.replace(MAP_NOTE, "My note about $1 says:");
    return narrow ? plain.replace("14 of 41", `${first.count} of ${all}`) : plain;
  };
  return {
    own:
      me || question
        ? { quote: quote.filter(Boolean).join(" "), source: source(me ? 2 : 1) }
        : undefined,
    quote: ({ quote: text }) =>
      narrow ? text.replace("14 of the 41", `${first.count} of the ${all}`) : text,
    ask: question ? { text: questionLine(question), proofId: "Y1" } : undefined,
    line: ({ text, proofId }) => {
      if (question && !proofId && text.endsWith("?")) return "";
      if (proofId === "Y1" && (me || question || !example))
        return [who, question ? "" : asks(text)].filter(Boolean).join(" ");
      return counts(text);
    },
  };
}

const EDITS: Record<PipelineKey, (asked: Asked) => Edit | null> = {
  find: findEdit,
  job: jobEdit,
  meet: meetEdit,
  map: mapEdit,
};

/** Every fact the person changed is in the message in their own words, or the line is left out. */
export function withOwnFacts(pipeline: PipelineKey, run: Run, draft: Draft): Draft {
  const edit = EDITS[pipeline]({
    run,
    draft,
    changed: (index) => changedFact(pipeline, run, index),
    source: (index) => factAt(pipeline, run, index).source,
  });
  if (!edit) return draft;
  const { extra, ask } = edit;
  const change = (lines: DraftLine[], short: boolean): DraftLine[] => {
    const next = lines
      .map((entry) => ({ ...entry, text: edit.line(entry) }))
      .filter(
        ({ text }, at, all) => text !== "" && all.findIndex((entry) => entry.text === text) === at,
      );
    if (ask && !next.some(({ text }) => text.includes(ask.text))) next.push(ask);
    if (!extra || short) return next;
    return [...next.slice(0, -1), { text: extra.line, proofId: extra.proof.id }, ...next.slice(-1)];
  };
  const body = change(draft.body, false);
  const short = change(draft.short, true);
  const used = new Set([...body, ...short].map(({ proofId }) => proofId));
  const groups = draft.groups.map((group, place) => ({
    ...group,
    proofs: [
      ...group.proofs.map((proof) =>
        edit.own && OWN.test(proof.id)
          ? { ...proof, ...edit.own }
          : { ...proof, quote: edit.quote?.(proof) ?? proof.quote },
      ),
      ...(extra && place === draft.groups.length - 1 ? [extra.proof] : []),
    ].filter(({ id }) => used.has(id)),
  }));
  return {
    ...draft,
    subject: edit.subject ?? draft.subject,
    body,
    short,
    groups: groups.filter(({ proofs }) => proofs.length > 0),
  };
}
