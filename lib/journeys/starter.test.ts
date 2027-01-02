import { describe, expect, it } from "vitest";

import { MIN_GOAL_LENGTH } from "@/lib/journeys/goals";
import { charactersShort, STARTERS, withStarter } from "@/lib/journeys/starter";

describe("withStarter", () => {
  it("turns a first word into the start of the sentence", () => {
    expect(withStarter("meet", "meet_people")).toBe("Meet people who ");
    expect(withStarter("  Find a ", "job_seeker")).toBe("Find a job as ");
  });

  it("fills an empty box", () => {
    expect(withStarter("", "founder")).toBe("Find customers for ");
  });

  it("leads into a short sentence that is not the start of the pipeline", () => {
    expect(withStarter("climate", "explore")).toBe("Explore the market for climate");
  });

  it("keeps a sentence that is already long enough", () => {
    const text = "find a backend role at a climate company";
    expect(withStarter(text, "meet_people")).toBe(text);
  });

  it("leaves the words alone for a pipeline with no starter", () => {
    expect(withStarter("meet", "general")).toBe("meet");
  });

  it("makes every starter long enough to add, so picking a pipeline turns the button on", () => {
    for (const [journey, starter] of Object.entries(STARTERS)) {
      if (journey === "general") continue;
      expect(charactersShort(starter)).toBe(0);
    }
  });
});

describe("charactersShort", () => {
  it("counts what is missing, ignoring spaces at the ends", () => {
    expect(charactersShort("  meet  ")).toBe(MIN_GOAL_LENGTH - 4);
  });

  it("is zero once the sentence is long enough", () => {
    expect(charactersShort("x".repeat(MIN_GOAL_LENGTH))).toBe(0);
  });
});
