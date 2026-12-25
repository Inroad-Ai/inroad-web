import { HANA_INTRODUCTION } from "./own-drafts";
import type { Resume } from "./own-resume";
import type { BoardCard, Extras, LedgerAction, PipelineKey } from "./types";
import type { Work } from "./work";

type Idea = Extras["reportIdeas"][number];
export type TipAction =
  LedgerAction | { kind: "letter"; id: string } | { kind: "find"; word: string };
export type ReportTip = Omit<Idea, "action"> & { action: TipAction };

/** What the report teaches, in one line. */
export const LEARNT: Record<PipelineKey, string> = {
  find: "Emails about a refund or complaint problem work best. Write those first.",
  job: "Notes that show one project with one result work best.",
  meet: "People answer most when you offer help.",
  map: "Clinic software comes second, and needs less money to start.",
};

/** Letters that use the reason that worked best, the best one first. */
const LIKE: Record<PipelineKey, { id: string; why: string }[]> = {
  find: [
    { id: "willow-air", why: "Same refund reason that got 2 of 2" },
    { id: "stonegate-rail", why: "Their chat was wrong too, and that got 2 of 2" },
  ],
  job: [
    { id: "juniper-pay", why: "It shows one test and what came out" },
    { id: "pinegrove-schools", why: "It shows one school project with real users" },
  ],
  meet: [
    { id: "mei-tanaka", why: "You can help with a first data hire" },
    { id: "amara-obi", why: "You can help with their sensors" },
  ],
  map: [
    { id: "sam-okoro", why: "Two people is thin proof, and Sam leads the nurses" },
    { id: "vera-lund", why: "Two people is thin proof, and Vera sells to clinics" },
  ],
};

const READ: Record<PipelineKey, string> = {
  find: "Read the email",
  job: "Read the note",
  meet: "Read the message",
  map: "Read the question",
};

const HELPS = "You can help";
const NOT_WRITTEN_TO = ["New", "Written", "Ready"];

/** Letters that still wait in the first column, so nobody is told to write twice. */
export const openLetters = (work: Work): BoardCard[] =>
  (work.board[0]?.cards ?? []).filter((card) =>
    work.messages.some((message) => message.id === card.id && message.status === "waiting"),
  );

/** The open letters that look like the ones that worked. */
export function lettersLike(pipeline: PipelineKey, work: Work) {
  const open = openLetters(work);
  return LIKE[pipeline].flatMap(({ id, why }) => {
    const card = open.find((entry) => entry.id === id);
    return card ? [{ id, name: card.name, why }] : [];
  });
}

/** True once the person did what an idea asks for. */
function isDone(idea: Idea, pipeline: PipelineKey, work: Work, resume: Resume): boolean {
  if (idea.action.kind !== "page") return false;
  const { page } = idea.action;
  if (page === "resume") return Object.values(resume.orders).some(([top]) => top === "clinic");
  if (page === "asks") return !work.items.some((item) => item.missing === "Portfolio link");
  if (page === "links")
    return work.messages.some(
      ({ id, status }) =>
        id === HANA_INTRODUCTION.id && (status === "sent" || status === "scheduled"),
    );
  if (page !== "list") return false;
  return pipeline === "meet"
    ? !work.items.some((item) => item.fit === HELPS && NOT_WRITTEN_TO.includes(item.stage ?? "New"))
    : !work.items.some((item) => item.stage === "New");
}

/** Ideas that still make sense now. One that is done makes room for the next letter to read. */
export function reportTips(
  pipeline: PipelineKey,
  ideas: Idea[],
  work: Work,
  resume: Resume,
): ReportTip[] {
  const like = lettersLike(pipeline, work);
  const others = openLetters(work)
    .filter((card) => !like.some(({ id }) => id === card.id))
    .map(({ id, name, sub }) => ({ id, name, why: sub }));
  const ask = pipeline === "map";
  const letters = [...like, ...others].map(({ id, name, why }): ReportTip => {
    const first = id === LIKE[pipeline][0]?.id;
    return {
      icon: ask ? "chat" : "mail",
      title: ask ? `Ask ${name} too` : `Write to ${name} ${first ? "first" : "next"}`,
      why,
      label: READ[pipeline],
      action: { kind: "letter", id },
    };
  });
  return ideas.flatMap((idea): ReportTip[] => {
    const writes = idea.action.kind === "page" && idea.action.page === "write";
    if (writes || isDone(idea, pipeline, work, resume)) {
      const next = letters.shift();
      return next ? [next] : [];
    }
    return idea.action.kind === "page" && idea.action.page === "list" && pipeline === "meet"
      ? [{ ...idea, action: { kind: "find", word: HELPS } }]
      : [idea];
  });
}
