import { z } from "zod";

import { PIPELINE_PAGES, SHARED_PAGES } from "./types";

const pageName = z.enum([
  ...SHARED_PAGES,
  ...PIPELINE_PAGES.find,
  ...PIPELINE_PAGES.job,
  ...PIPELINE_PAGES.meet,
  ...PIPELINE_PAGES.map,
]);
const taskAsk = z.object({ title: z.string(), about: z.string(), due: z.string() });

/** What a button under an answer does. */
export const chatActionSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("page"), page: pageName }),
  z.object({ kind: z.literal("find"), word: z.string() }),
  z.object({ kind: z.literal("item"), name: z.string() }),
  z.object({ kind: z.literal("message"), id: z.string() }),
  z.object({ kind: z.literal("write"), names: z.array(z.string()), why: z.string() }),
  z.object({ kind: z.literal("introduce") }),
  z.object({ kind: z.literal("tasks"), tasks: z.array(taskAsk) }),
  z.object({ kind: z.literal("brief"), text: z.string() }),
  z.object({ kind: z.literal("watch"), name: z.string() }),
  z.object({ kind: z.literal("file"), name: z.string(), text: z.string() }),
  z.object({ kind: z.literal("copy"), text: z.string() }),
  z.object({ kind: z.literal("panel"), panel: z.string() }),
  z.object({ kind: z.literal("voice") }),
  z.object({ kind: z.literal("ask"), question: z.string() }),
]);
export type ChatAction = z.infer<typeof chatActionSchema>;

const buttonSchema = z.object({ label: z.string(), icon: z.string(), action: chatActionSchema });
export type ChatButton = z.infer<typeof buttonSchema>;

export const answerSchema = z.object({
  /** What was read to answer, in order. */
  steps: z.array(z.string()),
  /** Plain text. Only <b> is understood, blank lines make paragraphs. */
  text: z.string(),
  chart: z
    .object({
      title: z.string(),
      bars: z.array(z.object({ name: z.string(), value: z.number(), total: z.number() })),
    })
    .optional(),
  list: z
    .object({
      title: z.string(),
      rows: z.array(
        z.object({
          name: z.string(),
          why: z.string(),
          icon: z.string().optional(),
          face: z.string().optional(),
          action: chatActionSchema.optional(),
        }),
      ),
    })
    .optional(),
  table: z
    .object({ title: z.string(), head: z.array(z.string()), rows: z.array(z.array(z.string())) })
    .optional(),
  buttons: z.array(buttonSchema),
  followUps: z.array(z.string()),
  /** False when we did not know. Then nothing is offered as a report. */
  known: z.boolean(),
});
export type Answer = z.infer<typeof answerSchema>;

export const exchangeSchema = z.object({
  id: z.string(),
  question: z.string(),
  about: z.string(),
  answer: answerSchema,
  status: z.enum(["reading", "done", "stopped"]),
  feedback: z.enum(["", "yes", "no"]),
  saved: z.boolean(),
});
export type Exchange = z.infer<typeof exchangeSchema>;

export const chatSchema = z.object({
  id: z.string(),
  title: z.string(),
  when: z.string(),
  exchanges: z.array(exchangeSchema),
});
export type Chat = z.infer<typeof chatSchema>;
