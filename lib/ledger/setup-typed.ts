import { z } from "zod";

import { perPipeline } from "./per-pipeline";

/** The two short answers while they are being typed, with the request they belong to. */
export const typedAnswers = perPipeline(
  "setup-answers",
  z.object({ text: z.string(), first: z.string(), second: z.string() }),
  () => ({ text: "", first: "", second: "" }),
);
