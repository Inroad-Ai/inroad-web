import { z } from "zod";

import { perPipeline } from "./per-pipeline";
import type { PipelineKey } from "./types";

const personSchema = z.object({
  name: z.string(),
  email: z.string(),
  role: z.enum(["read", "comment", "write"]),
  waiting: z.boolean(),
});
export type TeamPerson = z.infer<typeof personSchema>;

const settingsSchema = z.object({
  name: z.string(),
  line: z.string(),
  language: z.string(),
  city: z.string(),
  bigText: z.boolean(),
  /** The hour we look, and the hours a message may go out. */
  lookAt: z.number(),
  sendUntil: z.number(),
  /** Monday first. */
  days: z.array(z.boolean()),
  dailyLimit: z.string(),
  stopWhenIdle: z.boolean(),
  fastMonday: z.boolean(),
  undoTime: z.string(),
  dayMost: z.number(),
  remind: z.boolean(),
  signOff: z.string(),
  trainAi: z.boolean(),
  leaveOut: z.array(z.string()),
  plan: z.enum(["Free", "Starter", "Team"]),
  card: z.string(),
  people: z.array(personSchema),
  /** The day the account goes away, or empty. */
  deleteOn: z.string(),
});
export type Settings = z.infer<typeof settingsSchema>;

const LINES: Record<PipelineKey, { name: string; line: string; limit: string }> = {
  find: { name: "Sara Malik", line: "Founder, Fernlight", limit: "10 companies a day" },
  job: { name: "Hamza Raza", line: "Final year design student, Lahore", limit: "10 jobs a day" },
  meet: { name: "Nadia Aslam", line: "Data engineer, Karachi", limit: "5 people a day" },
  map: { name: "Bilal Qureshi", line: "Marketing, looking at health tech", limit: "All changes" },
};

export const settingsStores = perPipeline<Settings>("settings", settingsSchema, (pipeline) => ({
  name: LINES[pipeline].name,
  line: LINES[pipeline].line,
  language: "English",
  city: pipeline === "job" ? "Lahore" : "Karachi",
  bigText: false,
  lookAt: 8,
  sendUntil: 16,
  days: [true, true, true, true, true, false, false],
  dailyLimit: LINES[pipeline].limit,
  stopWhenIdle: true,
  fastMonday: false,
  undoTime: "30 seconds",
  dayMost: 20,
  remind: true,
  signOff: "Thank you,",
  trainAi: false,
  leaveOut: ["Jo Hale, jo@hale.example", "Rowan Ash, rowan@ash.example"],
  plan: "Starter",
  card: "Visa, ends in 4242",
  people: [{ name: "Omar Siddiqui", email: "omar@siddiqui.example", role: "read", waiting: false }],
  deleteOn: "",
}));

export function saveSetting(pipeline: PipelineKey, change: Partial<Settings>): () => void {
  return settingsStores.change(pipeline, (settings) => ({ ...settings, ...change }));
}

export const hourLabel = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** "every weekday", "every day", "on Monday and Friday" or "on no day". */
export function daysText(days: boolean[]): string {
  const on = LONG.filter((_, index) => days[index]);
  if (on.length === 0) return "on no day";
  if (on.length === 7) return "every day";
  if (on.length === 5 && !days[5] && !days[6]) return "every weekday";
  if (on.length === 2 && days[5] && days[6]) return "at the weekend";
  if (on.length === 1) return `every ${on[0] ?? ""}`;
  return `on ${on.slice(0, -1).join(", ")} and ${on.at(-1) ?? ""}`;
}

/** When we look next. Today is Monday, and today's look is already done. */
export function nextRun(settings: Pick<Settings, "days" | "lookAt" | "fastMonday">): string {
  if (settings.fastMonday && settings.days[0]) return "Today at 14:00";
  const ahead = [1, 2, 3, 4, 5, 6, 7].find((step) => settings.days[step % 7]);
  if (!ahead) return "Not planned";
  const day = ahead === 1 ? "Tomorrow" : (LONG[ahead % 7] ?? "");
  return `${day} at ${hourLabel(settings.lookAt)}`;
}

/** The week as it will run with these times. */
export function weekPlan(
  settings: Pick<Settings, "days" | "lookAt" | "fastMonday">,
): { day: string; text: string }[] {
  const last = settings.days.lastIndexOf(true);
  return DAY_NAMES.map((day, index) => {
    if (!settings.days[index]) return { day, text: index < 5 ? "Free day" : "" };
    const twice = settings.fastMonday && index === 0;
    const time = twice ? `${hourLabel(settings.lookAt)} and 14:00` : hourLabel(settings.lookAt);
    return { day, text: index === last ? `${time}, then your report` : time };
  }).filter((entry) => entry.text);
}
