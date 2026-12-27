import { describe, expect, it } from "vitest";

import { PIPELINE_STAGES } from "@/lib/types/company";

import { STAGE_HINTS, STAGE_TONES, STAGE_WORDS, stageFrom } from "./stage-words";

describe("stage words", () => {
  it("has a word, hint and tone for every server stage", () => {
    for (const stage of PIPELINE_STAGES) {
      expect(STAGE_WORDS[stage]).toBeTruthy();
      expect(STAGE_HINTS[stage]).toBeTruthy();
      expect(STAGE_TONES[stage]).toBeTruthy();
    }
  });

  it("calls rejected Not moving forward", () => {
    expect(STAGE_WORDS.rejected).toBe("Not moving forward");
  });

  it("stageFrom accepts a known stage and ignores anything else", () => {
    expect(stageFrom("contacted")).toBe("contacted");
    expect(stageFrom("nonsense")).toBeUndefined();
    expect(stageFrom(null)).toBeUndefined();
  });
});
