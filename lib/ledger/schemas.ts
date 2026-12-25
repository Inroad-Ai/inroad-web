import { z } from "zod";

import { PIPELINE_KEYS } from "./types";
import type {
  BoardColumn,
  Draft,
  HistoryEntry,
  Item,
  LedgerAction,
  Notification,
  PageKey,
  Task,
  ViewState,
} from "./types";

const pageSchema = z.string() as unknown as z.ZodType<PageKey>;
const stateSchema = z.string() as unknown as z.ZodType<ViewState>;

export const actionSchema: z.ZodType<LedgerAction> = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("page"), page: pageSchema, state: stateSchema.optional() }),
  z.object({ kind: z.literal("item"), index: z.number() }),
  z.object({ kind: z.literal("panel"), panel: z.string() }),
  z.object({ kind: z.literal("setting"), index: z.number() }),
  z.object({ kind: z.literal("undo") }),
  z.object({ kind: z.literal("add"), pipeline: z.enum(PIPELINE_KEYS) }),
  z.object({ kind: z.literal("say"), text: z.string() }),
  z.object({ kind: z.literal("none") }),
]);

const lineSchema = z.object({ text: z.string(), proofId: z.string() });

export const draftSchema: z.ZodType<Draft> = z.object({
  to: z.string(),
  role: z.string(),
  email: z.string(),
  emailState: z.string(),
  emailNote: z.string(),
  subject: z.string(),
  greeting: z.string(),
  groups: z.array(
    z.object({
      title: z.string(),
      proofs: z.array(
        z.object({ id: z.string(), title: z.string(), quote: z.string(), source: z.string() }),
      ),
    }),
  ),
  body: z.array(lineSchema),
  short: z.array(lineSchema),
  leftOut: z.object({ text: z.string(), reason: z.string() }),
});

export const itemSchema: z.ZodType<Item> = z.object({
  id: z.string(),
  index: z.number(),
  name: z.string(),
  sub: z.string(),
  why: z.string(),
  fit: z.string(),
  firstFit: z.string().optional(),
  person: z.string().optional(),
  emailState: z.string().optional(),
  stage: z.string().optional(),
  newest: z.string().optional(),
  checks: z.array(z.boolean()).optional(),
  role: z.string().optional(),
  skills: z.string().optional(),
  missing: z.string().optional(),
  closes: z.string().optional(),
  daysLeft: z.number().optional(),
  sure: z.string().optional(),
  way: z.string().optional(),
  started: z.string().optional(),
  people: z.string().optional(),
  change: z.string().optional(),
  changedOn: z.string().optional(),
  watching: z.boolean().optional(),
});

export const boardSchema: z.ZodType<BoardColumn[]> = z.array(
  z.object({
    id: z.string(),
    name: z.string(),
    sub: z.string(),
    more: z.number(),
    cards: z.array(
      z.object({
        id: z.string(),
        name: z.string(),
        sub: z.string(),
        label: z.string(),
        action: actionSchema,
        when: z.string(),
        tone: z.string(),
      }),
    ),
  }),
);

export const taskSchema: z.ZodType<Task & { done: boolean }> = z.object({
  id: z.string(),
  title: z.string(),
  about: z.string(),
  due: z.string(),
  label: z.string(),
  action: actionSchema,
  now: z.boolean(),
  done: z.boolean(),
});

export const notificationSchema: z.ZodType<Notification> = z.object({
  id: z.string(),
  title: z.string(),
  text: z.string(),
  time: z.string(),
  icon: z.string(),
  label: z.string(),
  action: actionSchema,
  fresh: z.boolean(),
});

export const historySchema: z.ZodType<HistoryEntry> = z.object({
  id: z.string(),
  time: z.string(),
  title: z.string(),
  detail: z.string(),
  by: z.string(),
  action: actionSchema,
});
