import { DATA } from "./data";
import { nobodyFound } from "./draft-plain";
import type { PipelineKey } from "./types";
import type { Work } from "./work";

type Test = (work: Work) => boolean;

interface TaskLink {
  /** The message that the button of this task opens. */
  opens?: string;
  /** The company or person in the list, when the line itself names something else. */
  item?: string;
  done?: Test;
}
interface NoteLink {
  item?: string;
  opens?: string;
  reply?: boolean;
}

export type LetterState = "open" | "planned" | "sent" | "dropped";

/** Where a message is now. A letter that nobody opened yet is open as well. */
export function letterState(work: Work, id: string): LetterState {
  const status = work.messages.find((message) => message.id === id)?.status;
  if (status === "scheduled") return "planned";
  if (status === "sent") return "sent";
  return status === "skipped" ? "dropped" : "open";
}

const handled =
  (id: string): Test =>
  (work) =>
    letterState(work, id) !== "open";
const message = (id: string, item?: string): TaskLink => ({ opens: id, item, done: handled(id) });

/** What each shipped task is about. A task closes when that thing is settled on any page. */
const TASKS: Record<PipelineKey, Record<string, TaskLink>> = {
  find: {
    "read-the-email-to-elena": message("marlow-energy"),
    "decide-on-oakfield-insurance": {
      done: (work) => {
        const item = work.items.find((entry) => entry.name === "Oakfield Insurance");
        return !item || !nobodyFound(item) || !["New", ""].includes(item.stage ?? "");
      },
    },
  },
  job: {
    "pick-a-time-with-mara": {},
    "read-the-note-to-clover-studio": message("clover-studio", "Clover Studio"),
    "add-a-portfolio-link": {
      done: (work) => !work.items.some((item) => item.missing === "Portfolio link"),
    },
    "answer-the-offer": { done: handled("offer-yes") },
    "read-the-reminder-to-ivy": message("reminder-marlow-energy"),
  },
  meet: {
    "answer-daniel": { item: "Daniel Osei" },
    "read-the-message-to-mei": message("mei-tanaka", "Mei Tanaka"),
    "send-hana-the-pipeline-notes": { item: "Hana Yousaf", done: handled("notes-hana-yousaf") },
    "prepare-the-call-with-rafael": { item: "Rafael Lima" },
    "say-hello-to-jonas-again": { item: "Jonas Weber" },
  },
  map: {
    "pick-the-right-number": {
      done: (work) => work.approved.includes(DATA.map.approvals[2]?.title ?? ""),
    },
    "read-the-question-to-omar": message("omar-haddad"),
    "remind-dr-lin-wei": message("reminder-dr-lin-wei"),
  },
};

const NOTES: Record<PipelineKey, Record<string, NoteLink>> = {
  find: {
    "priya-raman-answered": { item: "Harbor Health", reply: true },
    "your-call-with-ada-is-on-wednesday": { item: "Kestrel Travel" },
    "marlow-energy-has-a-new-head-of-support": { item: "Marlow Energy", opens: "marlow-energy" },
    "copperline-foods-changed-its-form": { item: "Copperline Foods" },
  },
  job: {
    "mara-lindqvist-wants-to-talk": { item: "Quayside Tools", reply: true },
    "clover-studio-closes-on-wednesday": { item: "Clover Studio", opens: "clover-studio" },
    "beacon-maps-made-an-offer": { item: "Beacon Maps" },
    "harbor-health-opened-an-internship": { item: "Harbor Health" },
  },
  meet: {
    "daniel-osei-said-yes": { item: "Daniel Osei", reply: true },
    "your-call-with-rafael-is-on-wednesday": { item: "Rafael Lima" },
    "hana-still-waits-for-your-link": { item: "Hana Yousaf" },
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
    before.messages === after.messages &&
    before.approved === after.approved &&
    before.replySent === after.replySent;
  if (same) return after;
  const still = new Set(after.items.map((item) => item.name));
  const gone = new Set(before.items.map((item) => item.name).filter((name) => !still.has(name)));
  const answered = !before.replySent && after.replySent !== "";
  const read = ({ reply, opens }: NoteLink) =>
    (reply && answered) || (opens && !handled(opens)(before) && handled(opens)(after));
  return {
    ...after,
    tasks: after.tasks
      .filter((task) => !gone.has(TASKS[pipeline][task.id]?.item ?? task.about))
      .map((task) => {
        const test = TASKS[pipeline][task.id]?.done;
        const now = test?.(after);
        return test && now !== undefined && now !== test(before) ? { ...task, done: now } : task;
      }),
    notifications: after.notifications
      .filter((note) => !gone.has(NOTES[pipeline][note.id]?.item ?? ""))
      .map((note) => {
        const link = NOTES[pipeline][note.id];
        return note.fresh && link && read(link) ? { ...note, fresh: false } : note;
      }),
  };
}

/** "Wednesday 09:00" stays, "Tomorrow 14:00" gets a small letter, to stand inside a sentence. */
export const goesAt = (time: string) => time.replace(/^To(?=day|morrow)/, "to");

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
