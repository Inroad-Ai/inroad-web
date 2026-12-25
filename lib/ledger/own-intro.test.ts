import { describe, expect, it } from "vitest";

import { changeIntro, introFrom, introStore, secondsToSay, introText } from "./own-intro";

const intro = introStore.getInitial();

describe("changeIntro", () => {
  it("leaves out a place and keeps the sentence whole", () => {
    const change = changeIntro(intro, "do not mention Karachi");
    expect(change.text).toMatch(/^I am Nadia, a data engineer\. For five years/);
  });
  it("swaps words both ways of asking", () => {
    expect(changeIntro(intro, "replace five years with six years").text).toContain("six years");
    expect(changeIntro(intro, "say eight years instead of five years").text).toContain(
      "eight years",
    );
  });
  it("changes the length and the tone", () => {
    expect(changeIntro(intro, "make it shorter").length).toBe(0);
    expect(changeIntro(intro, "warmer please").tone).toBe(1);
    expect(changeIntro({ ...intro, length: 2 }, "longer").length).toBeUndefined();
  });
  it("adds a sentence", () => {
    expect(changeIntro(intro, "add I play chess").text).toMatch(/I play chess\.$/);
  });
  it("says so when a word is not there or it does not understand", () => {
    expect(changeIntro(intro, "do not mention Paris").text).toBeUndefined();
    expect(changeIntro(intro, "blue").text).toBeUndefined();
  });
  it("tells how long it takes to say", () => {
    expect(secondsToSay(introText(intro))).toBe(14);
  });
});

describe("introFrom", () => {
  it("makes three lengths from what was said, and gives a way back", () => {
    const before = introStore.get();
    const undo = introFrom("I am Nadia. I clean data. I want to help the climate");
    const said = [0, 1, 2].map((length) => introText({ ...introStore.get(), length }));
    expect(said).toEqual([
      "I am Nadia.",
      "I am Nadia. I clean data.",
      "I am Nadia. I clean data. I want to help the climate.",
    ]);
    undo();
    expect(introStore.get()).toEqual(before);
  });
});
