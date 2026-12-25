import { z } from "zod";

import { isNewAccount } from "./account";
import { DATA } from "./data";
import { nobodyFound, personAt } from "./draft-plain";
import { addTask } from "./own-work";
import { perPipeline } from "./per-pipeline";
import { TODAY } from "./task-days";
import type { Item, PipelineData, PipelineKey } from "./types";
import { changeWork, log, workStore } from "./work";
import { callMarks } from "./work-settled";

type Prep = NonNullable<PipelineData["prep"]>;

const notesSchema = z.object({
  aim: z.string(),
  when: z.string(),
  done: z.array(z.string()),
  open: z.array(z.string()),
  added: z.array(z.string()),
  notes: z.string(),
  practised: z.number(),
  told: z.string(),
});
export type CallNotes = z.infer<typeof notesSchema>;

export const NO_NOTES: CallNotes = {
  aim: "",
  when: "",
  done: [],
  open: [],
  added: [],
  notes: "",
  practised: 0,
  told: "",
};

export const prepStores = perPipeline<Record<string, CallNotes>>(
  "prep",
  z.record(z.string(), notesSchema),
  () => ({}),
);

export const changeNotes = (pipeline: PipelineKey, id: string, part: Partial<CallNotes>) =>
  prepStores.change(pipeline, (all) => ({
    ...all,
    [id]: { ...NO_NOTES, ...all[id], ...part },
  }));

/** The call we wrote a full plan for. Every other call gets a plan from what we know. */
export const MAIN_CALL = "main";

export interface Call {
  id: string;
  company: string;
  prep: Prep;
}

const GOAL: Record<PipelineKey, (name: string) => string> = {
  find: (name) => `Find out if ${name} wants to try it for two weeks`,
  job: () => "Show how you work, with one project",
  meet: (name) => `Learn how ${name} got started`,
  map: (name) => `Hear why ${name} works the way it does`,
};
const SAY: Record<PipelineKey, { title: string; why: string }[]> = {
  find: [
    { title: "Show it on one of their own answers", why: "People believe their own examples" },
    { title: "Ask who fixes answers today", why: "That person decides" },
  ],
  job: [
    { title: "Walk through one project", why: "One story is easier to remember than ten" },
    { title: "Ask what the first month looks like", why: "It shows that you want to start" },
  ],
  meet: [
    { title: "Say what you do in one sentence", why: "They know where to begin" },
    { title: "Ask what they would do differently", why: "It is the answer you cannot read" },
  ],
  map: [
    { title: "Read your question out loud", why: "You both start at the same place" },
    { title: "Ask for one number", why: "Your brief needs it" },
  ],
};

function planFor(pipeline: PipelineKey, item: Item): Prep {
  const known = !nobodyFound(item);
  const who =
    pipeline === "map"
      ? personAt(item.name) || item.name
      : known
        ? (item.person ?? item.name)
        : item.name;
  const first = who.split(" ")[0] ?? who;
  const main = isNewAccount(workStore(pipeline).get()) ? undefined : DATA[pipeline].prep;
  return {
    who,
    role: who === item.name ? (item.role ?? "") : [item.role, item.name].filter(Boolean).join(", "),
    when: "",
    length: "30 minutes",
    goal: GOAL[pipeline](pipeline === "meet" ? first : item.name),
    say: [
      { title: `Start with why you wrote to ${first}`, why: item.why, proofId: "S1" },
      ...SAY[pipeline].map((entry, index) => ({ ...entry, proofId: `S${index + 2}` })),
    ],
    questions: main?.questions ?? [],
    todo: [
      { text: `Read your messages with ${first} once more`, done: false },
      { text: "Test your microphone", done: false },
      { text: "Have one example open in a tab", done: false },
    ],
    about: item.why ? `We chose ${first} for one reason. ${item.why}.` : "",
  };
}

/** The call for one item. No item, or the one with the full plan, gives the main call. */
export function callFor(pipeline: PipelineKey, items: Item[], about: string): Call | null {
  const main = isNewAccount(workStore(pipeline).get()) ? undefined : DATA[pipeline].prep;
  const item = items.find((entry) => entry.id === about);
  const isMain =
    main && (!item || (item.person ?? item.name) === main.who || item.name === main.who);
  if (isMain) return { id: MAIN_CALL, company: main.role.split(", ")[1] ?? "", prep: main };
  return item ? { id: item.id, company: item.name, prep: planFor(pipeline, item) } : null;
}

export interface Todo {
  text: string;
  done: boolean;
  own: boolean;
}

/** What to do before the call, with what the person ticked and added. */
export function todosOf(prep: Prep, notes: CallNotes = NO_NOTES): Todo[] {
  return [
    ...prep.todo.map(({ text, done }) => ({
      text,
      done: notes.done.includes(text) || (done && !notes.open.includes(text)),
      own: false,
    })),
    ...notes.added.map((text) => ({ text, done: notes.done.includes(text), own: true })),
  ];
}

export function toggleTodo(pipeline: PipelineKey, call: Call, text: string): () => void {
  const notes = prepStores.of(pipeline).get()[call.id] ?? NO_NOTES;
  const done = todosOf(call.prep, notes).find((entry) => entry.text === text)?.done;
  const without = (list: string[]) => list.filter((entry) => entry !== text);
  return changeNotes(pipeline, call.id, {
    done: done ? without(notes.done) : [...without(notes.done), text],
    open: done ? [...without(notes.open), text] : without(notes.open),
  });
}

/** "Wednesday 6 January, 15:00" in its parts. */
export function readWhen(when: string) {
  const found = /^(\w+) (\d+) (\w+), (\d+):(\d+)$/.exec(when);
  if (!found) return null;
  const [, weekday = "", day = "", month = "", hour = "", minute = ""] = found;
  return { weekday, day, month, time: `${hour}:${minute}` };
}

const two = (value: number) => String(value).padStart(2, "0");

/** A calendar file with the notes inside. Every calendar can open it. */
export function calendarFile(call: Call, notes: CallNotes = NO_NOTES): string {
  const when = readWhen(notes.when || call.prep.when);
  const [hour = 9, minute = 0] = (when?.time ?? "09:00").split(":").map(Number);
  const month = `${TODAY.getFullYear()}${two(TODAY.getMonth() + 1)}`;
  const day = `${month}${two(Number(when?.day ?? 6))}`;
  const end = hour * 60 + minute + Number.parseInt(call.prep.length, 10);
  const text = [
    `Your aim: ${notes.aim || call.prep.goal}`,
    ...call.prep.say.map((entry, index) => `${index + 1}. ${entry.title}`),
    ...call.prep.questions.map((entry) => `${entry.ask} ${entry.answer}`),
    ...(notes.notes ? [`Your notes: ${notes.notes}`] : []),
  ].join("\n");
  const safe = (value: string) => value.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//InRoad//Call notes//EN",
    "BEGIN:VEVENT",
    `UID:${call.id}-${day}@inroad.example`,
    `DTSTAMP:${month}${two(TODAY.getDate())}T080000Z`,
    `DTSTART:${day}T${two(hour)}${two(minute)}00`,
    `DTEND:${day}T${two(Math.floor(end / 60))}${two(end % 60)}00`,
    `SUMMARY:${safe(`Call with ${call.prep.who}`)}`,
    `DESCRIPTION:${safe(text)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

/** Saves what happened in the call, closes everything that got ready for it, and puts the next step on the task list. */
export function tellHowItWent(pipeline: PipelineKey, call: Call, told: string): () => void {
  const first = call.prep.who.split(" ")[0] ?? call.prep.who;
  const undoNotes = changeNotes(pipeline, call.id, { told });
  const marks = callMarks([call.company, call.prep.who]);
  const undoLog = changeWork(pipeline, (work) =>
    log(
      { ...work, approved: [...new Set([...work.approved, ...marks])] },
      `You talked to ${call.prep.who}`,
      told,
    ),
  );
  const undoTask = addTask(pipeline, {
    title: `Keep what you promised ${first}`,
    about: call.company || call.prep.who,
    due: "Friday",
    label: "See your notes",
    action: { kind: "page", page: "prep" },
  });
  return () => {
    undoTask();
    undoLog();
    undoNotes();
  };
}
