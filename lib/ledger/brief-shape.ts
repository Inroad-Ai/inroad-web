import { z } from "zod";

const noteSchema = z.object({ id: z.string(), text: z.string(), source: z.string() });
export type BriefNote = z.infer<typeof noteSchema>;

export const briefSchema = z.object({
  title: z.string(),
  text: z.string(),
  quote: z.string(),
  risk: z.string(),
  next: z.string(),
  notes: z.array(noteSchema),
  shorter: z.boolean(),
  forManager: z.boolean(),
  chart: z.boolean(),
  shared: z.boolean(),
});
export type Brief = z.infer<typeof briefSchema>;
