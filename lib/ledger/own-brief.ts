import { briefSchema } from "./brief-shape";
import type { Brief, BriefNote } from "./brief-shape";
import { createStore } from "./create-store";
import { briefSteps, partSaid } from "./history-brief";
import { MARKET, PER_PATIENT, PER_PATIENT_MONTHS } from "./own-market";
import type { PdfBlock } from "./own-pdf";
import { changeWork, log } from "./work";
import type { Work } from "./work";

const LONG =
  "41 companies started this year. The largest group watches patients at home [1]. Nine of the 14 companies on our list now charge clinics for each patient, up from two in September [2].";
const SHORT =
  "Of 41 new companies, the largest group watches patients at home [1]. Nine of the 14 on our list charge clinics for each patient [2].";

export type { Brief, BriefNote };

export const briefStore = createStore<Brief>(
  {
    title: "The growth is in watching patients between visits, and clinics pay for it",
    text: LONG,
    quote: "Clinics did not use what they had already paid for.",
    risk: "",
    next: "",
    notes: [],
    shorter: false,
    forManager: false,
    chart: false,
    shared: false,
  },
  { key: "own-brief", schema: briefSchema },
);

export const BRIEF_META = {
  small: "Health tech, January 2027",
  barsNote: "New companies this year. Counted from company registers on 4 January.",
  link: "https://inroad.example/b/health-tech-2027",
};

export const MANAGER_LINE =
  "In short: look at tools that watch patients at home first. The clinics already pay for them, and nobody leads yet.";

export const RISK_TEXT =
  "Clinics may stop paying when few patients use the tool. Farah said they did not use what they had already paid for. Prices also change fast: three companies changed theirs today. No nurse has told us their side yet.";
export const NEXT_TEXT =
  "Ask Dr Lin Wei what could go wrong. Read the new register figures. Decide on Thursday 7 January.";

export const CHARGE_TITLE = "Companies that charge for each patient, of the 14 on our list";

/** Who said the quote, and whether we may use the name. Nobody said yes so far. */
export const quoteFrom = (asked: boolean): string =>
  `Farah Nadeem, Clearwell Clinics. ${asked ? "We asked if we may name Farah" : "Ask before you use the name"}`;

const bare = (text: string) => text.replace(/[“”"]/g, "").trim();
/** What stands under "Also found". A quote that already stands on the page is not said twice. */
export const alsoFound = (brief: Pick<Brief, "notes" | "quote">): BriefNote[] =>
  brief.notes.filter((note) => !brief.quote || bare(note.text) !== bare(brief.quote));

export const gapsIn = (brief: Brief): number =>
  [brief.quote, brief.risk, brief.next].filter((text) => !text).length;

const TASK = "finish-your-brief";
/** The task about the brief says how much is still missing. */
export const withBriefTask = (work: Work, brief: Brief): Work => {
  const gaps = gapsIn(brief);
  const about = gaps ? `${gaps} ${gaps === 1 ? "gap" : "gaps"} left` : "Every part is written";
  return {
    ...work,
    tasks: work.tasks.map((task) => (task.id === TASK ? { ...task, about } : task)),
  };
};

/** Changes the brief, writes it in History with a way back, and returns undo. */
export function changeBrief(part: Partial<Brief>): () => void {
  const before = briefStore.get();
  const next = { ...before, ...part };
  briefStore.set(next);
  const steps = briefSteps.get();
  const undoWork = changeWork("map", (work) => {
    const logged = log(withBriefTask(work, next), "You changed your brief", partSaid(before, next));
    const [entry] = logged.history;
    if (entry) briefSteps.set({ ...steps, [entry.id]: { before, after: next } });
    return logged;
  });
  return () => {
    undoWork();
    briefSteps.set(steps);
    briefStore.set(before);
  };
}

/** Changes the brief together with something that History already names, such as a card that moved. */
export function changeBriefQuietly(part: Partial<Brief>): () => void {
  const before = briefStore.get();
  const next = { ...before, ...part };
  briefStore.set(next);
  const undoWork = changeWork("map", (work) => withBriefTask(work, next));
  return () => {
    undoWork();
    briefStore.set(before);
  };
}

export function setShorter(shorter: boolean): () => void {
  const { text } = briefStore.get();
  const own = text !== LONG && text !== SHORT;
  return changeBrief({ shorter, text: own ? text : shorter ? SHORT : LONG });
}

export const inBrief = (brief: Pick<Brief, "notes">, id: string) =>
  brief.notes.some((note) => note.id === id);
export function addNote(note: BriefNote): () => void {
  const { notes } = briefStore.get();
  return changeBrief({ notes: [...notes.filter((entry) => entry.id !== note.id), note] });
}
export const removeNote = (id: string) =>
  changeBrief({ notes: briefStore.get().notes.filter((note) => note.id !== id) });

export interface BriefRequest {
  part?: Partial<Brief>;
  said: string;
}

/** Turns what the person says into a change. Says so when it did not understand. */
export function readBriefRequest(brief: Brief, request: string): BriefRequest {
  const ask = request.trim().replace(/[.!]+$/, "");
  const swap = /^(?:replace|change)\s+["“]?(.+?)["”]?\s+(?:with|to|by)\s+["“]?(.+?)["”]?$/i.exec(
    ask,
  );
  if (swap?.[1] && swap[2]) {
    const [, from, to] = swap;
    if (brief.text.includes(from)) {
      return { part: { text: brief.text.replaceAll(from, to) }, said: `It says “${to}” now` };
    }
    if (brief.title.includes(from)) {
      return {
        part: { title: brief.title.replaceAll(from, to) },
        said: `The title says “${to}” now`,
      };
    }
    return { said: `“${from}” is not on this page` };
  }
  if (/manager|boss/i.test(ask))
    return { part: { forManager: true }, said: "It starts with the short answer now" };
  if (/(remove|without|no|hide|take out).*(chart|graph)/i.test(ask))
    return { part: { chart: false }, said: "The chart is out" };
  if (/chart|graph/i.test(ask))
    return { part: { chart: true }, said: "There is a chart of the price change now" };
  if (/\bshorter\b|^short|make .*short/i.test(ask))
    return {
      part: { shorter: true, text: brief.text === LONG ? SHORT : brief.text },
      said: "It is shorter now",
    };
  if (/\blonger\b|more detail/i.test(ask))
    return {
      part: { shorter: false, text: brief.text === SHORT ? LONG : brief.text },
      said: "The longer text is back",
    };
  if (/wrong|risk/i.test(ask))
    return {
      part: { risk: RISK_TEXT },
      said: "We wrote what could go wrong. Read it before you share",
    };
  if (/next/i.test(ask))
    return {
      part: { next: NEXT_TEXT },
      said: "We wrote what comes next. Read it before you share",
    };
  const add = /^(?:add|say|write|mention)\s+(?:that\s+)?(.{4,})$/i.exec(ask);
  if (add?.[1]) {
    const text = `${add[1].charAt(0).toUpperCase()}${add[1].slice(1)}.`;
    return {
      part: {
        notes: [
          ...brief.notes,
          { id: `own-${brief.notes.length}-${text.length}`, text, source: "You" },
        ],
      },
      said: "Added at the end of the page",
    };
  }
  return {
    said: "We cannot do that here yet, so nothing changed. You can press the pencil next to a line and change it, or try “shorter”.",
  };
}

export function briefBlocks(brief: Brief, asked = false): PdfBlock[] {
  const found = alsoFound(brief);
  const heading = (text: string): PdfBlock => ({ kind: "heading", text });
  const text = (value: string): PdfBlock => ({ kind: "text", text: value });
  return [
    { kind: "small", text: BRIEF_META.small },
    { kind: "title", text: brief.title },
    ...(brief.forManager ? [text(MANAGER_LINE)] : []),
    text(brief.text),
    { kind: "bars", bars: MARKET.map((part) => ({ name: part.name, value: part.companies })) },
    ...(brief.shorter ? [] : [{ kind: "small" as const, text: BRIEF_META.barsNote }]),
    ...(brief.chart
      ? [
          heading(CHARGE_TITLE),
          {
            kind: "bars" as const,
            bars: PER_PATIENT.map((value, index) => ({
              name: PER_PATIENT_MONTHS[index] ?? "",
              value,
            })),
          },
        ]
      : []),
    ...(brief.quote
      ? [
          { kind: "quote" as const, text: `“${brief.quote}”` },
          { kind: "small" as const, text: quoteFrom(asked) },
        ]
      : []),
    ...(brief.risk ? [heading("What could go wrong"), text(brief.risk)] : []),
    ...(brief.next ? [heading("What we do next"), text(brief.next)] : []),
    ...(found.length ? [heading("Also found")] : []),
    ...found.map((note) => text(`${note.text} (${note.source})`)),
    heading("Where the numbers come from"),
    { kind: "small", text: "1. Company registers, 41 links, read on 4 January 2027" },
    { kind: "small", text: "2. 14 price pages, 9 now and 2 in September" },
  ];
}
