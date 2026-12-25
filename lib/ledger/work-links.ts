import type { PipelineKey, Task } from "./types";
import type { Work } from "./work";
import {
  MAIN_CALL_WITH,
  callOver,
  goesAt,
  handled,
  itemDecided,
  letterState,
  linkAsked,
  linkSettled,
  numberPicked,
  offerSaid,
  offerSettled,
} from "./work-settled";
import type { LetterState, Test } from "./work-settled";

interface TaskLink {
  /** The message that the button of this task opens. */
  opens?: string;
  /** The company or person in the list, when the line itself names something else. */
  item?: string;
  done?: Test;
  /** What the line says now, when it stays open but means something else. */
  says?: (work: Work) => Partial<Pick<Task, "about" | "due">>;
}
interface NoteLink {
  item?: string;
  opens?: string;
  /** Once this is settled, there is nothing left to read. */
  over?: Test;
  reply?: boolean;
}

export { goesAt, letterState };
export type { LetterState };

const message = (id: string, item?: string): TaskLink => ({ opens: id, item, done: handled(id) });

/** What each shipped task is about. A task closes when that thing is settled on any page. */
const TASKS: Record<PipelineKey, Record<string, TaskLink>> = {
  find: {
    "read-the-email-to-elena": message("marlow-energy"),
    "decide-on-oakfield-insurance": { done: itemDecided("Oakfield Insurance") },
    "prepare-the-call-with-ada": { done: callOver(MAIN_CALL_WITH.find) },
  },
  job: {
    "pick-a-time-with-mara": {},
    "read-the-note-to-clover-studio": message("clover-studio", "Clover Studio"),
    "add-a-portfolio-link": {
      done: linkSettled,
      says: (work) => (linkSettled(work) ? {} : { about: linkAsked(work.items, false) }),
    },
    "prepare-the-interview": { done: callOver(MAIN_CALL_WITH.job) },
    "answer-the-offer": {
      item: "Beacon Maps",
      done: handled("offer-yes"),
      says: (work) =>
        offerSettled(work)
          ? { about: offerSaid(work)?.text ?? "", due: "15 January" }
          : { about: "Beacon Maps", due: "Friday" },
    },
    "read-the-reminder-to-ivy": message("reminder-marlow-energy"),
  },
  meet: {
    "answer-daniel": { item: "Daniel Osei" },
    "read-the-message-to-mei": message("mei-tanaka", "Mei Tanaka"),
    "send-hana-the-pipeline-notes": { item: "Hana Yousaf", done: handled("notes-hana-yousaf") },
    "prepare-the-call-with-rafael": {
      item: "Rafael Lima",
      done: callOver(MAIN_CALL_WITH.meet),
    },
    "say-hello-to-jonas-again": { item: "Jonas Weber" },
  },
  map: {
    "pick-the-right-number": { done: numberPicked },
    "read-the-question-to-omar": message("omar-haddad"),
    "remind-dr-lin-wei": message("reminder-dr-lin-wei"),
    "remind-paulo-reis": message("reminder-paulo-reis"),
  },
};

const NOTES: Record<PipelineKey, Record<string, NoteLink>> = {
  find: {
    "priya-raman-answered": { item: "Harbor Health", reply: true },
    "your-call-with-ada-is-on-wednesday": {
      item: "Kestrel Travel",
      over: callOver(MAIN_CALL_WITH.find),
    },
    "marlow-energy-has-a-new-head-of-support": { item: "Marlow Energy", opens: "marlow-energy" },
    "copperline-foods-changed-its-form": { item: "Copperline Foods" },
  },
  job: {
    "mara-lindqvist-wants-to-talk": { item: "Quayside Tools", reply: true },
    "clover-studio-closes-on-wednesday": { item: "Clover Studio", opens: "clover-studio" },
    "beacon-maps-made-an-offer": { item: "Beacon Maps", over: offerSettled },
    "harbor-health-opened-an-internship": { item: "Harbor Health" },
  },
  meet: {
    "daniel-osei-said-yes": { item: "Daniel Osei", reply: true },
    "your-call-with-rafael-is-on-wednesday": {
      item: "Rafael Lima",
      over: callOver(MAIN_CALL_WITH.meet),
    },
    "hana-still-waits-for-your-link": {
      item: "Hana Yousaf",
      over: handled("notes-hana-yousaf"),
    },
    "mei-tanaka-asked-a-question-you-can-answer": { item: "Mei Tanaka", opens: "mei-tanaka" },
  },
  map: { "farah-nadeem-answered": { reply: true } },
};

/** The message behind a task or a notification, or an empty text. */
export const messageBehind = (pipeline: PipelineKey, id: string) =>
  TASKS[pipeline][id]?.opens ?? NOTES[pipeline][id]?.opens ?? "";

/**
 * Carries one change on to everything that talks about the same company or message, so tasks and
 * notifications never say something else than the list, the messages and the board.
 */
export function settle(pipeline: PipelineKey, before: Work, after: Work): Work {
  const same =
    before.items === after.items &&
    before.board === after.board &&
    before.messages === after.messages &&
    before.approved === after.approved &&
    before.replySent === after.replySent;
  if (same) return after;
  const still = new Set(after.items.map((item) => item.name));
  const gone = new Set(before.items.map((item) => item.name).filter((name) => !still.has(name)));
  const answered = !before.replySent && after.replySent !== "";
  const now = (test: Test) => !test(before) && test(after);
  const read = ({ reply, opens, over }: NoteLink) =>
    (reply && answered) || (opens && now(handled(opens))) || (over && now(over));
  return {
    ...after,
    tasks: after.tasks
      .filter((task) => !gone.has(TASKS[pipeline][task.id]?.item ?? task.about))
      .map((task) => {
        const { done: test, says } = TASKS[pipeline][task.id] ?? {};
        const done = test && test(after) !== test(before) ? test(after) : task.done;
        const said = says?.(after);
        const changed = said && JSON.stringify(said) !== JSON.stringify(says?.(before));
        return { ...task, ...(changed ? said : {}), done };
      }),
    notifications: after.notifications
      .filter((note) => !gone.has(NOTES[pipeline][note.id]?.item ?? ""))
      .map((note) => {
        const link = NOTES[pipeline][note.id];
        return note.fresh && link && read(link) ? { ...note, fresh: false } : note;
      }),
  };
}

const LATER: Partial<Record<PipelineKey, { name: string; task: string }>> = {
  find: { name: "Juniper Bank", task: "write-to-lena-again" },
  meet: { name: "Jonas Weber", task: "say-hello-to-jonas-again" },
};

/** The day somebody asked us to write again. The task holds it, so there is one date only. */
export function laterDay(pipeline: PipelineKey, work: Work, name: string): string {
  const later = LATER[pipeline];
  if (later?.name !== name) return "";
  return work.tasks.find((task) => task.id === later.task && !task.done)?.due ?? "";
}
