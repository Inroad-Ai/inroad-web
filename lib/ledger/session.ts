import { z } from "zod";

import { createStore } from "./create-store";
import { PIPELINE_KEYS } from "./types";
import type { PipelineKey } from "./types";

const sessionSchema = z.object({
  email: z.string(),
  started: z.array(z.enum(PIPELINE_KEYS)),
  /** Pipelines whose first setup has just finished: Home shows the first day. */
  firstDay: z.array(z.enum(PIPELINE_KEYS)),
  menuSmall: z.boolean(),
  tourSeen: z.boolean(),
});
export type Session = z.infer<typeof sessionSchema>;

export const sessionStore = createStore<Session>(
  { email: "", started: [], firstDay: [], menuSmall: false, tourSeen: false },
  { key: "session", schema: sessionSchema },
);

export function signIn(email: string): void {
  sessionStore.set((session) => ({ ...session, email }));
}

export function startPipeline(pipeline: PipelineKey, firstDay: boolean): void {
  sessionStore.set((session) => ({
    ...session,
    started: session.started.includes(pipeline) ? session.started : [...session.started, pipeline],
    firstDay: firstDay
      ? [...new Set([...session.firstDay, pipeline])]
      : session.firstDay.filter((key) => key !== pipeline),
  }));
}

export function toggleMenuSize(): void {
  sessionStore.set((session) => ({ ...session, menuSmall: !session.menuSmall }));
}
