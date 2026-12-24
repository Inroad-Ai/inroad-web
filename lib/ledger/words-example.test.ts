import { describe, expect, it } from "vitest";

import { DATA } from "./data";
import { PIPELINE_KEYS } from "./types";
import {
  avoidWords,
  learnFrom,
  readOwnRule,
  rulesFromLessons,
  sendWindow,
  writeExample,
} from "./words-example";
import { NO_RULES, wordsStores } from "./words-store";

const rules = wordsStores.of("find").getInitial();
const draft = DATA.find.draft;

describe("the example", () => {
  it.each(PIPELINE_KEYS)("starts as the short draft for %s", (pipeline) => {
    const example = writeExample(DATA[pipeline].draft, rules, "Sam Lee");
    expect(example.lines.map((entry) => entry.text)).toEqual(
      DATA[pipeline].draft.short.map((entry) => entry.text),
    );
    expect(example.lines.some((entry) => entry.fresh)).toBe(false);
    expect(example.words).toBeLessThan(50);
  });

  it.each(PIPELINE_KEYS)("really changes with each tone for %s", (pipeline) => {
    const texts = (["Like me", "Friendly", "Direct", "Formal"] as const).map((tone) =>
      JSON.stringify(writeExample(DATA[pipeline].draft, { ...rules, tone }, "Sam Lee")),
    );
    expect(new Set(texts).size).toBe(4);
  });

  it("adds a line before the question", () => {
    const { lines } = writeExample(draft, { ...rules, freeTime: true }, "Sam Lee");
    expect(lines.at(-2)).toEqual({ text: "I am free on Tuesday at 11:00.", fresh: true });
  });

  it("is longer without rules", () => {
    expect(writeExample(draft, NO_RULES, "Sam Lee").words).toBeGreaterThan(
      writeExample(draft, rules, "Sam Lee").words,
    );
  });
});

describe("words to avoid", () => {
  it("swaps whole words only and keeps the capital", () => {
    expect(avoidWords("Start the art. Art wins.", [{ word: "art", instead: "craft" }]).text).toBe(
      "Start the craft. Craft wins.",
    );
  });
  it("drops a word that has no better one", () => {
    expect(avoidWords("It is a really good list.", [{ word: "really", instead: "" }]).text).toBe(
      "It is a good list.",
    );
  });
  it("reads a rule in plain words", () => {
    expect(readOwnRule("never use the word synergy")).toEqual({
      avoid: { word: "synergy", instead: "" },
    });
    expect(readOwnRule("Always say thank you")).toEqual({ thanks: true });
    expect(readOwnRule("Be kind")).toEqual({});
  });
});

describe("learning from an email", () => {
  const email =
    "Hey Tom,\nI saw the new chat on your site and tried it twice today.\nCan I show you what it missed?\nCheers,\nSara";
  it("finds how it opens, ends and how long it is", () => {
    expect(learnFrom(email).map((lesson) => lesson.id)).toEqual([
      "short",
      "hello",
      "goodbye",
      "question",
    ]);
    expect(rulesFromLessons(learnFrom(email))).toEqual({
      tone: "Like me",
      short: true,
      hello: "Hey",
      goodbye: "Cheers,",
    });
  });
  it("asks for more when there is too little", () => {
    expect(learnFrom("Hi Tom")).toEqual([]);
  });
});

describe("the days it goes out", () => {
  const week = [true, true, true, true, true, false, false];
  it("follows the settings and the Friday rule", () => {
    expect(sendWindow(week, true, 8, 17)).toBe(
      "Goes out Monday to Thursday, between 08:00 and 17:00.",
    );
    expect(sendWindow(week, false, 8, 17)).toBe(
      "Goes out Monday to Friday, between 08:00 and 17:00.",
    );
    expect(sendWindow([true, false, true, false, false, false, false], true, 9, 12)).toBe(
      "Goes out on Monday and Wednesday, between 09:00 and 12:00.",
    );
  });
});
