import { z } from "zod";

import { createStore } from "./create-store";
import { INFO } from "./data";
import { SETUP_STEPS } from "./routes";
import { siteOfEmail } from "./setup-checks";
import { PIPELINE_KEYS } from "./types";
import type { PipelineKey } from "./types";

const fileSchema = z.object({ name: z.string(), note: z.string() });
export type AddedFile = z.infer<typeof fileSchema>;

const setupSchema = z.object({
  /** What the person typed, kept from the landing page on. */
  text: z.string(),
  typedAt: z.number(),
  picked: z.enum(PIPELINE_KEYS).nullable(),
  file: fileSchema.nullable(),
  /** The pipeline whose results are open. */
  current: z.enum(PIPELINE_KEYS).nullable(),
  /** The second wish, when two were typed at once. */
  alsoAsked: z.enum(PIPELINE_KEYS).nullable(),
  /** The screen where the person pressed Leave setup. */
  leftFrom: z.enum(["", ...SETUP_STEPS]).default(""),
  linkTo: z.string(),
  linkAt: z.number(),
  name: z.string(),
  /** The mail account that messages go out from. */
  mail: z.string(),
  rules: z.array(z.string()),
  notMe: z.boolean(),
  starts: z.object({ day: z.string(), count: z.number() }),
});
export type Setup = z.infer<typeof setupSchema>;

export const setupStore = createStore<Setup>(
  {
    text: "",
    typedAt: 0,
    picked: null,
    file: null,
    current: null,
    alsoAsked: null,
    leftFrom: "",
    linkTo: "",
    linkAt: 0,
    name: "",
    mail: "",
    rules: [],
    notMe: false,
    starts: { day: "", count: 0 },
  },
  { key: "setup-1", schema: setupSchema },
);

export const patchSetup = (part: Partial<Setup>) =>
  setupStore.set((setup) => ({ ...setup, ...part }));

/** The example account behind Continue with Google. */
export const EXAMPLE_ACCOUNT: Record<PipelineKey, string> = {
  find: "sara@fernlight.example",
  job: "hamza@mail.example",
  meet: "nadia@mail.example",
  map: "bilal@mail.example",
};

/**
 * The name to sign with. Empty when a person signed in with an email we do not know, or skipped
 * the sign-in and asked for something of their own.
 */
export function signature(
  pipeline: PipelineKey,
  email: string,
  name: string,
  own: boolean,
): string {
  if (name) return name;
  const known = email ? Object.values(EXAMPLE_ACCOUNT).includes(email) : !own;
  return known ? INFO[pipeline].person : "";
}

export const knownSites = (email: string) =>
  [...new Set(["fernlight.example", siteOfEmail(email)])].filter(Boolean);

export const DAILY_STARTS = 10;
const LINK_LIFE = 24 * 60 * 60 * 1000;
export const dayOf = (time: number) => new Date(time).toDateString();

export const startsLeft = (setup: Setup, now: number) =>
  setup.starts.day === dayOf(now) ? Math.max(0, DAILY_STARTS - setup.starts.count) : DAILY_STARTS;

export const linkExpired = (setup: Setup, now: number) =>
  setup.linkAt > 0 && now - setup.linkAt > LINK_LIFE;

/** Another day has started since these words were typed. */
export const cameBackLater = (setup: Setup, now: number) =>
  setup.typedAt > 0 && Boolean(setup.text) && dayOf(setup.typedAt) !== dayOf(now);
