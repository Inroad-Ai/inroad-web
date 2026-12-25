import { z } from "zod";

import { createStore } from "./create-store";
import type { PdfBlock } from "./own-pdf";
import type { Item } from "./types";

const lineSchema = z.object({
  id: z.string(),
  title: z.string(),
  sub: z.string(),
  text: z.string(),
});
export type ResumeLine = z.infer<typeof lineSchema>;

const resumeSchema = z.object({
  lines: z.array(lineSchema),
  tools: z.string(),
  /** The order of lines for each job, when the person moved one by hand. */
  orders: z.record(z.string(), z.array(z.string())),
  file: z.string(),
  job: z.string(),
});
export type Resume = z.infer<typeof resumeSchema>;

export interface ResumeJob {
  name: string;
  why: string;
  first: string;
  asks: { ask: string; shown: string }[];
}

export const RESUME_JOBS: ResumeJob[] = [
  {
    name: "Quayside Tools",
    why: "Booking work first",
    first: "clinic",
    asks: [
      { ask: "Real screens you designed", shown: "clinic" },
      { ask: "Figma", shown: "tools" },
      { ask: "English", shown: "Your note" },
    ],
  },
  {
    name: "Juniper Pay",
    why: "User tests first",
    first: "tests",
    asks: [
      { ask: "User tests", shown: "tests" },
      { ask: "Figma", shown: "tools" },
      { ask: "English", shown: "Your note" },
    ],
  },
  {
    name: "Clover Studio",
    why: "Web work first",
    first: "course",
    asks: [
      { ask: "Web pages you built", shown: "course" },
      { ask: "Figma", shown: "tools" },
      { ask: "Brand work", shown: "" },
    ],
  },
  {
    name: "Lantern Books",
    why: "Reading app first",
    first: "reading",
    asks: [
      { ask: "An app about reading", shown: "reading" },
      { ask: "User tests", shown: "tests" },
      { ask: "Figma", shown: "tools" },
    ],
  },
];

/** The jobs a new account can put its resume in order for: only the ones on its own list. */
export const resumeJobs = (items: Item[], fresh: boolean): ResumeJob[] =>
  fresh
    ? items.map(
        ({ name, missing }) =>
          RESUME_JOBS.find((job) => job.name === name) ?? {
            name,
            why: "Same order as your file",
            first: "",
            asks: [
              { ask: "Figma", shown: "tools" },
              { ask: "English", shown: "Your note" },
              ...(missing ? [{ ask: missing, shown: "" }] : []),
            ],
          },
      )
    : RESUME_JOBS;

const TEST_TEXT = "Wrote the questions, ran both rounds, changed three screens after.";

export const resumeStore = createStore<Resume>(
  {
    lines: [
      {
        id: "clinic",
        title: "Clinic booking app",
        sub: "Team of three, spring 2026",
        text: "Redesigned how patients book. Older patients missed the date button, so we made the whole row the button.",
      },
      { id: "tests", title: "User tests with 12 patients", sub: "Two rounds", text: TEST_TEXT },
      {
        id: "course",
        title: "Course website",
        sub: "Basic HTML and CSS",
        text: "Built and shipped for 60 students.",
      },
      {
        id: "reading",
        title: "Reading app study",
        sub: "Personal project",
        text: "Mapped how people pick the next book.",
      },
    ],
    tools: "Figma, basic HTML, paper tests",
    orders: {},
    file: "",
    job: "Juniper Pay",
  },
  { key: "own-resume", schema: resumeSchema },
);

/** The same lines, with the ones that matter for this job on top. */
export function linesFor(resume: Resume, job: ResumeJob): ResumeLine[] {
  const order = resume.orders[job.name];
  const place = (line: ResumeLine) => {
    const at = order?.indexOf(line.id) ?? -1;
    if (at >= 0) return at;
    if (order) return order.length;
    return line.id === job.first ? -1 : 0;
  };
  return [...resume.lines].sort((a, b) => place(a) - place(b));
}

export function moveLine(resume: Resume, job: ResumeJob, id: string, by: -1 | 1): Resume {
  const order = linesFor(resume, job).map((line) => line.id);
  const from = order.indexOf(id);
  const to = from + by;
  const other = order[to];
  if (from < 0 || other === undefined) return resume;
  order[from] = other;
  order[to] = id;
  return { ...resume, orders: { ...resume.orders, [job.name]: order } };
}

/** Reads a plain text resume: parts are split by an empty line, the first line is the title. */
export function readResumeText(text: string): ResumeLine[] {
  return text
    .split(/\r?\n\s*\r?\n/)
    .map((part) =>
      part
        .split(/\r?\n/)
        .map((row) => row.trim())
        .filter(Boolean),
    )
    .filter((rows) => rows.length > 1)
    .slice(0, 12)
    .map(([title = "", ...rest], index) => ({
      id: `file-${index}`,
      title,
      sub: rest.length > 1 ? (rest[0] ?? "") : "",
      text: (rest.length > 1 ? rest.slice(1) : rest).join(" "),
    }));
}

/** True once the line about user tests says how much changed. */
export const hasResult = (resume: Resume) =>
  resume.lines.some(
    (line) => line.id === "tests" && line.text !== TEST_TEXT && /\d/.test(line.text),
  );

export const RESUME_PERSON = {
  name: "Hamza Raza",
  line: "Final year design student, Lahore. Free from 1 June.",
};

export function resumeBlocks(
  resume: Resume,
  job: ResumeJob,
  person: typeof RESUME_PERSON = RESUME_PERSON,
): PdfBlock[] {
  return [
    { kind: "title", text: person.name },
    ...(person.line ? [{ kind: "small" as const, text: person.line }] : []),
    ...linesFor(resume, job).flatMap((line): PdfBlock[] => [
      { kind: "heading", text: line.title },
      ...(line.sub ? [{ kind: "small" as const, text: line.sub }] : []),
      { kind: "text", text: line.text },
    ]),
    ...(resume.tools
      ? [
          { kind: "heading" as const, text: "Tools" },
          { kind: "text" as const, text: resume.tools },
        ]
      : []),
  ];
}
