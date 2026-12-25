import { DATA, INFO } from "./data";
import { address, line, proof } from "./draft-parts";
import { honestDraft } from "./setup-facts";
import { withOwnFacts } from "./setup-own-facts";
import { NEW_LETTER } from "./setup-run";
import type { Letter, Run } from "./setup-run";
import type { Draft, DraftLine, PipelineKey } from "./types";

/** The first line to each example result that has no message of its own. */
const OPENERS: Record<string, string> = {
  "Harbor Health": "Your job page says you are hiring someone to check AI answers.",
  "Kestrel Travel": "I saw that you added an AI agent to your live chat.",
  "Tidewater Telecom": "Your support team doubled this year.",
  "Copperline Foods": "I read that you moved your support to Zendesk.",
  "Pinegrove Schools": "I read that you are testing an AI helpdesk.",
  "Saffron Health": "Your intern will work on clinic software, and that is the work I know best.",
  "Beacon Maps": "You are a small team that designs in Figma, and so am I.",
  "Marlow Energy": "Your internship is remote and open to students.",
  "Atlas Freight": "Your design systems internship is remote, which suits me.",
  "Daniel Osei": "You built a data pipeline like the one I worked on.",
  "Rafael Lima": "You share your forest data openly, and I have used it.",
  "Hana Yousaf": "I am from Karachi too, and I follow what you build at Coolroof.",
  "Jonas Weber": "I read what you write about data quality.",
  "Saffron Health team": "I read that booking tools are becoming the front door of a clinic.",
  "Stillwater Mind team": "I read that employers pay for your service, not patients.",
  "Copper Pharmacy team": "I read that home delivery grows in small cities.",
  "Fairline Cover team": "I read that you lower the price for healthy habits.",
};

const slug = (text: string) => text.toLowerCase().replace(/[^a-z]+/g, "");
export const idOf = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/** Who and what a row is about, in the same words for every pipeline. */
export function rowFacts(pipeline: PipelineKey, row: number) {
  const cells = INFO[pipeline].rows[row] ?? [];
  const [one = "", two = "", three = "", four = "", five = ""] = cells;
  if (pipeline === "find") return { about: one, person: four, why: two, state: five };
  if (pipeline === "job")
    return {
      about: two,
      person: five === "Not listed" ? "" : five,
      why: three,
      state: five === "Not listed" ? "Not public" : "Verified",
    };
  if (pipeline === "meet")
    return {
      about: one,
      person: one,
      why: three,
      state: five === "Email" ? "Published" : "Not public",
      profile: five === "LinkedIn" ? five : "",
    };
  return { about: one, person: "", why: three, state: "Not public" };
}

const writtenFor = (draft: Draft, about: string, person: string) =>
  draft.role.includes(about) || (person !== "" && draft.to === person);

/** The closing question for each reason to meet someone. The first keeps what we wrote. */
const CLOSING = [
  "",
  "Is your team looking for someone this year?",
  "Would you talk with me about building something in this field?",
  "Could I help with that for a few hours?",
];

/** The message for a row, or null when we have too little to write a good one. */
export function rowDraft(pipeline: PipelineKey, row: number, reason = "", why = 0): Draft | null {
  const draft = writeDraft(pipeline, row, reason);
  const closing = pipeline === "meet" ? CLOSING[why] : "";
  if (!draft || !closing) return draft;
  const close = (lines: DraftLine[]) => [...lines.slice(0, -1), line(closing)];
  return { ...draft, body: close(draft.body), short: close(draft.short) };
}

/** The message for a row of this run, with the changed facts in it and an example marked as one. */
export function draftOf(pipeline: PipelineKey, run: Run, row: number): Draft | null {
  const { reason } = run.letters[row] ?? NEW_LETTER;
  const draft = rowDraft(pipeline, row, reason, run.why);
  return draft && withOwnFacts(pipeline, run, honestDraft(pipeline, run, draft));
}

function writeDraft(pipeline: PipelineKey, row: number, reason: string): Draft | null {
  const { about, person, why, state, profile } = rowFacts(pipeline, row);
  const info = INFO[pipeline];
  const written = [info.draft, DATA[pipeline].draft].find((draft) =>
    writtenFor(draft, about, person),
  );
  if (written) return written;
  const team = pipeline === "map" ? `${about} team` : `The team at ${about}`;
  const opener = OPENERS[person || team] ?? OPENERS[about] ?? "";
  if (!opener && !reason) return null;
  const to = person || team;
  const site = `${slug(about)}.example`;
  const mine = info.draft.groups[1];
  const own = mine?.proofs[0];
  const ownLines = info.draft.body.filter((entry) => entry.proofId === own?.id);
  const last = info.draft.body.at(-1);
  const where =
    pipeline === "meet" ? "Their website" : pipeline === "job" ? "The job post" : "Their news page";
  const subject = {
    find: "Checking your AI answers",
    job: `Your internship at ${about}`,
    meet: "Three short questions",
    map: "One question about your market",
  }[pipeline];
  const top = opener
    ? line(opener, "A1")
    : line(`${reason.charAt(0).toUpperCase()}${reason.slice(1).replace(/[.\s]+$/, "")}.`, "A2");
  const ask = pipeline === "map" ? line("What changed for you this year?") : line(last?.text ?? "");
  return {
    ...address({
      to,
      role: person
        ? `${pipeline === "meet" ? (info.rows[row]?.[1] ?? "") : `${pipeline === "job" ? "Hiring" : "Support"}, ${about}`}`
        : "No name found",
      email: person && state !== "Not public" ? `${slug(person.split(" ")[0] ?? "")}@${site}` : "",
      state: state === "Verified" || state === "Published" ? state : "Not public",
      note: profile
        ? `No email is public. Send it on ${profile}`
        : state === "Not public" || !person
          ? `Use the contact form on ${site}`
          : undefined,
    }),
    greeting: person ? `Hi ${person.split(" ")[0]},` : "Hello,",
    subject,
    groups: [
      {
        title: `What we found about ${about}`,
        proofs: opener
          ? [proof("A1", "Why now", why, where)]
          : [proof("A2", "Your reason", reason, "You told us")],
      },
      ...(mine && own ? [{ title: mine.title, proofs: [own] }] : []),
    ],
    body: [top, ...ownLines, ask],
    short: [top, ask],
    leftOut: {
      text: "Nothing else was close enough.",
      reason: "We would rather write a short message than guess.",
    },
  };
}

export interface LetterLine extends DraftLine {
  /** Added after we wrote it, so it shows in green. */
  fresh?: boolean;
}
export interface FinishedLetter {
  subject: string;
  greeting: string;
  lines: LetterLine[];
  sign: string;
}

export const WARM_LINE = "I hope the week is going well.";

const wordsOf = (text: string) => new Set(text.toLowerCase().match(/[a-z0-9]+/g) ?? []);

/** Which proof still stands behind a line after it was changed by hand. */
export function proofFor(text: string, draft: Draft): string {
  const words = wordsOf(text);
  const numbers = (value: string) => (value.match(/\d[\d,.]*/g) ?? []).join(" ");
  let best = { id: "", share: 0 };
  for (const entry of [...draft.body, ...draft.short]) {
    if (!entry.proofId || numbers(entry.text) !== numbers(text)) continue;
    const old = wordsOf(entry.text);
    const share =
      [...old].filter((word) => words.has(word)).length / Math.max(old.size, words.size);
    if (share > best.share) best = { id: entry.proofId, share };
  }
  return best.share >= 0.6 ? best.id : "";
}

/** The words to edit. The end is set once, in Settings. */
export const bodyText = ({ greeting, lines }: Pick<FinishedLetter, "greeting" | "lines">) =>
  [greeting, ...lines.map((entry) => entry.text)].filter(Boolean).join("\n\n");

/** The full text, ready to copy. */
export const letterText = (letter: FinishedLetter) =>
  [bodyText(letter), letter.sign].filter(Boolean).join("\n\n");

export function finishLetter(draft: Draft, letter: Letter, sign: string): FinishedLetter {
  const subject = letter.subject || draft.subject;
  if (letter.edited !== null) {
    const parts = letter.edited
      .split(/\n+/)
      .map((part) => part.trim())
      .filter(Boolean);
    const greeting = /^(hi|hello|dear|good)\b/i.test(parts[0] ?? "") ? (parts.shift() ?? "") : "";
    const lines: LetterLine[] = parts.map((text) => ({ text, proofId: proofFor(text, draft) }));
    return { subject, greeting, lines: withAdded(lines, letter.added), sign };
  }
  const base = letter.tone === "Shorter" ? draft.short : draft.body;
  const warm = letter.tone === "Warmer" ? [line(WARM_LINE)] : [];
  const kept = [...warm, ...base].filter((entry) => !letter.removed.includes(entry.text));
  return { subject, greeting: draft.greeting, lines: withAdded(kept, letter.added), sign };
}

/** New lines go before the closing question. A new question takes its place, but not that of a line with a proof. */
function withAdded(lines: LetterLine[], added: string[]): LetterLine[] {
  const asks = added.filter((text) => text.endsWith("?"));
  const fresh = (text: string): LetterLine => ({ text, proofId: "", fresh: true });
  const last = lines.slice(-1);
  const closing = last[0]?.text.endsWith("?") && !last[0].proofId;
  return [
    ...lines.slice(0, -1),
    ...added.filter((text) => !asks.includes(text)).map(fresh),
    ...(asks.length && closing ? [] : last),
    ...asks.map(fresh),
  ];
}
