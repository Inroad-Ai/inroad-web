import { timeIn } from "./settings-choices";
import { hourLabel, isShared, saveSetting, settingsStores, daysText } from "./settings-store";
import type { Settings } from "./settings-store";
import { PIPELINE_KEYS } from "./types";
import type { PipelineKey } from "./types";
import { changeWork, historyEntry } from "./work";

type Told = { title: string; detail: string };

const HOURS = "You changed when we work";
const turned = (on: boolean, what: string, yes: string, no: string): Told => ({
  title: `You turned ${on ? "on" : "off"}: ${what}`,
  detail: on ? yes : no,
});
const listed = (before: string[], after: string[], added: string, gone: string) => {
  const more = after.find((entry) => !before.includes(entry));
  const less = before.find((entry) => !after.includes(entry));
  return more ? `${added} ${more}` : `${less ?? "One"} ${gone}`;
};

/** What History says about each setting. */
const WORDS: Partial<Record<keyof Settings, (now: Settings, before: Settings) => Told>> = {
  name: (now) => ({ title: "You changed your name", detail: now.name }),
  line: (now) => ({ title: "You changed your last lines", detail: now.line || "Only your name" }),
  signOff: (now) => ({
    title: "You changed your last lines",
    detail: now.signOff || "Only your name",
  }),
  language: (now) => ({ title: "You changed your language", detail: now.language }),
  city: (now) => ({ title: "You changed your time", detail: timeIn(now.city, new Date()) }),
  bigText: (now) => ({
    title: "You changed your text size",
    detail: now.bigText ? "Large" : "Normal",
  }),
  dailyLimit: (now) => ({ title: "You changed how much we look for", detail: now.dailyLimit }),
  undoTime: (now) => ({
    title: "You changed your undo time",
    detail: `Undo stays open for ${now.undoTime}`,
  }),
  dayMost: (now) => ({
    title: "You changed how many messages can go out",
    detail: `At most ${now.dayMost} in one day`,
  }),
  stopWhenIdle: (now) =>
    turned(
      now.stopWhenIdle,
      "Stop when I do nothing for a week",
      "We stop when you are away",
      "We go on when you are away",
    ),
  fastMonday: (now) =>
    turned(now.fastMonday, "Look faster on Monday", "Twice on Monday", "Once on Monday"),
  trainAi: (now) =>
    turned(
      now.trainAi,
      "Use my data to train AI",
      "You can stop any time",
      "We do not use your data for this",
    ),
  leaveOut: (now, before) => ({
    title: "You changed who we leave out",
    detail: listed(before.leaveOut, now.leaveOut, "We never write to", "is off the list"),
  }),
  plan: (now) => ({ title: "You changed your plan", detail: `You are on ${now.plan}` }),
  card: (now) => ({ title: "You changed your card", detail: now.card }),
  people: (now, before) => ({
    title: "You changed who can see your lists",
    detail:
      now.people.length === before.people.length
        ? (now.people
            .filter((person) => !before.people.includes(person))
            .map((person) => `${person.name} can ${person.role}`)[0] ?? "")
        : listed(
            before.people.map((person) => person.name),
            now.people.map((person) => person.name),
            "You added",
            "cannot see them now",
          ),
  }),
};

const hoursTold = (now: Settings): Told => ({
  title: HOURS,
  detail: now.days.some(Boolean)
    ? `We look ${daysText(now.days)} at ${hourLabel(now.lookAt)}. Messages go out until ${hourLabel(now.sendUntil + 1)}`
    : "We do not look at all",
});

/** Writes one step in History. Dragging the hours gives one line, not one for each hour. */
export function logStep(pipeline: PipelineKey, { title, detail }: Told, whole: boolean) {
  const undos = (whole ? PIPELINE_KEYS : [pipeline]).map((key) =>
    changeWork(key, (work) => {
      const entry = historyEntry(title, detail);
      const [last] = work.history;
      const again = title === HOURS && last?.title === HOURS;
      return {
        ...work,
        history: [
          // Setup clears what the example did. A step about the whole account stays.
          whole ? { ...entry, id: `all-${entry.id}` } : entry,
          ...(again ? work.history.slice(1) : work.history),
        ],
      };
    }),
  );
  return () => undos.forEach((undo) => undo());
}

/** Saves a setting and writes it in History: in every pipeline when it is about the person. */
export function changeSettings(pipeline: PipelineKey, change: Partial<Settings>): () => void {
  const before = settingsStores.of(pipeline).get();
  const undos = [saveSetting(pipeline, change)];
  const now = settingsStores.of(pipeline).get();
  const differs = (name: keyof Settings) =>
    JSON.stringify(now[name]) !== JSON.stringify(before[name]);
  if (differs("days") || differs("lookAt") || differs("sendUntil"))
    undos.push(logStep(pipeline, hoursTold(now), false));
  let said = "";
  for (const [name, tell] of Object.entries(WORDS)) {
    if (!isSetting(name) || !differs(name)) continue;
    const told = tell(now, before);
    if (told.title === said) continue;
    said = told.title;
    undos.push(logStep(pipeline, told, isShared(name)));
  }
  return () => undos.reverse().forEach((undo) => undo());
}

const isSetting = (name: string): name is keyof Settings => name in WORDS;
