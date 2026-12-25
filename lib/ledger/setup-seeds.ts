import { INFO } from "./data";
import type { AddedFile } from "./setup-store";
import type { PipelineKey } from "./types";

export interface GoalDraft {
  text: string;
  picked: PipelineKey | null;
  file: AddedFile | null;
}

/** The resume of our example person. Any other file is the person's own. */
export const EXAMPLE_FILE = "Hamza-Raza-resume.pdf";
const RESUME: AddedFile = { name: EXAMPLE_FILE, note: "2 pages" };
const FIND = INFO.find.example;

/** What the box holds in a state a reviewer opens by its address. */
export function goalSeed(state: string, asked: PipelineKey | null): GoalDraft | null {
  const seed = (text: string, picked: PipelineKey | null, file: AddedFile | null = null) => ({
    text,
    picked,
    file,
  });
  switch (state) {
    case "badlink":
      return seed("fernlght.example", "find");
    case "vague":
      return seed("hello", null);
    case "both":
      return seed("Customers for my studio, or a design job", null);
    case "other":
      return seed("I run a small studio and need clients for wedding films", null);
    case "resume":
      return seed("", "job", RESUME);
    case "badfile":
    case "big":
      return seed("", "job");
    case "prior":
    case "notme":
      return seed("", null);
    case "second":
      return seed("", asked);
    case "back":
    case "backrun":
    case "welcome":
    case "failed":
    case "limit":
    case "nosave":
    case "offline":
      return seed(asked ? INFO[asked].example : FIND, asked ?? "find");
    default:
      return null;
  }
}

export const SPOKEN: Record<PipelineKey, string> = {
  find: "I built Fernlight. It replays what an AI agent did. I want my first ten customers",
  job: INFO.job.example,
  meet: INFO.meet.example,
  map: INFO.map.example,
};

/** What we already know after a first pipeline, so nobody answers twice. */
export const ALREADY_KNOWN: Record<PipelineKey, string> = {
  find: "Fernlight, and that you sell to heads of support.",
  job: "Your resume, and that you want a design internship.",
  meet: "Your work with data, and that you care about climate.",
  map: "Your work in marketing, and that you follow health tech.",
};
