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
const SAM = { signOff: "Thank you,", name: "Sam Lee", line: "" };

describe("the example", () => {
  it.each(PIPELINE_KEYS)("starts as the message that waits, for %s", (pipeline) => {
    const example = writeExample(pipeline, DATA[pipeline].draft, rules, SAM);
    expect(example.lines.map((entry) => entry.text)).toEqual(
      DATA[pipeline].draft.body.map((entry) => entry.text),
    );
    expect(example.lines.some((entry) => entry.fresh)).toBe(false);
    expect(example.words).toBeLessThan(70);
  });

  it.each(PIPELINE_KEYS)("really changes with each tone for %s", (pipeline) => {
    const texts = (["Like me", "Friendly", "Direct", "Formal"] as const).map((tone) =>
      JSON.stringify(writeExample(pipeline, DATA[pipeline].draft, { ...rules, tone }, SAM)),
    );
    expect(new Set(texts).size).toBe(4);
  });

  it("adds a line before the question", () => {
    const { lines } = writeExample("find", draft, { ...rules, freeTime: true }, SAM);
    expect(lines.at(-2)).toEqual({ text: "I am free on Thursday at 11:00 or 15:00.", fresh: true });
  });

  it("is longer without rules", () => {
    expect(writeExample("find", draft, NO_RULES, SAM).words).toBeGreaterThan(
      writeExample("find", draft, rules, SAM).words,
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
    expect(readOwnRule("Always thank them at the end")).toEqual({ thanks: true });
    expect(readOwnRule("Always write: I can call on Thursday.")).toEqual({
      line: "I can call on Thursday.",
    });
    expect(readOwnRule("always say that I answer the same day")).toEqual({
      line: "I answer the same day.",
    });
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
