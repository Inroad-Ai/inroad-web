import { describe, expect, it } from "vitest";

import { heardWords, joinWords, recognitionClass, speechError } from "./speech";

describe("speech", () => {
  it("finds the browser's recognition, prefixed or not", () => {
    class Fake {}
    expect(recognitionClass({ webkitSpeechRecognition: Fake })).toBe(Fake);
    expect(recognitionClass({ SpeechRecognition: Fake })).toBe(Fake);
    expect(recognitionClass({})).toBeNull();
    expect(recognitionClass(null)).toBeNull();
  });

  it("joins what was heard with single spaces", () => {
    const results = [
      { isFinal: true, 0: { transcript: "Leave out schools " } },
      { isFinal: false, 0: { transcript: " and show me who" } },
    ];
    expect(heardWords(results)).toBe("Leave out schools and show me who");
    expect(joinWords("", " a ", "")).toBe("a");
  });

  it("stays quiet on silence and explains a blocked microphone", () => {
    expect(speechError("no-speech")).toBeNull();
    expect(speechError("not-allowed")).toContain("microphone");
  });
});
