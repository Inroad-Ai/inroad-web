import { beforeEach, describe, expect, it } from "vitest";

import { INFO } from "./data";
import { changeFacts, changeWordsAndFacts, matchNever, reasonFor } from "./facts-link";
import { addFact, forgetFact, knowsStores, markWrong } from "./knows-store";
import { rulesStores } from "./rules-store";
import { PIPELINE_KEYS } from "./types";
import type { PipelineKey } from "./types";
import { saveAnswer } from "./work-home";
import { wordsStores } from "./words-store";

const knows = (pipeline: PipelineKey) => knowsStores.of(pipeline).get();
const words = (pipeline: PipelineKey) => wordsStores.of(pipeline).get();
const factIn = (pipeline: PipelineKey, group: "told" | "guess", text: string) => {
  const fact = knows(pipeline)[group].find((entry) => entry.text === text);
  if (!fact) throw new Error(`no fact: ${text}`);
  return fact;
};
const toldTexts = (pipeline: PipelineKey) => knows(pipeline).told.map((fact) => fact.text);

beforeEach(() => {
  PIPELINE_KEYS.forEach((pipeline) => {
    knowsStores.of(pipeline).reset();
    wordsStores.of(pipeline).reset();
    rulesStores.of(pipeline).reset();
  });
});

describe("a fact that is also a writing rule", () => {
  it("takes the Friday rule with it, and undo brings both back", () => {
    const fact = factIn("find", "told", "No emails on Friday");
    const { undo, rules } = changeFacts("find", () => forgetFact("find", "told", fact));
    expect(rules).toBe(true);
    expect(words("find").noFriday).toBe(false);
    undo();
    expect(words("find").noFriday).toBe(true);
    expect(toldTexts("find")).toContain("No emails on Friday");
  });

  it("leaves the rules alone for any other fact", () => {
    const fact = factIn("find", "told", "You sell to heads of support");
    const { rules } = changeFacts("find", () => forgetFact("find", "told", fact));
    expect(rules).toBe(false);
    expect(words("find").noFriday).toBe(true);
  });

  it.each(PIPELINE_KEYS)("works from the writing page in %s", (pipeline) => {
    changeWordsAndFacts(pipeline, { noFriday: false }, "off");
    expect(reasonFor(knows(pipeline), "noFriday")).toBeUndefined();
    const undo = changeWordsAndFacts(pipeline, { noFriday: true }, "on");
    expect(reasonFor(knows(pipeline), "noFriday")?.text).toBe(
      `No ${INFO[pipeline].draftWord}s on Friday`,
    );
    undo();
    expect(reasonFor(knows(pipeline), "noFriday")).toBeUndefined();
    changeFacts(pipeline, () => addFact(pipeline, "Never write to anyone on a Friday"));
    expect(words(pipeline).noFriday).toBe(true);
  });

  it("follows a guess that is wrong", () => {
    const fact = factIn("job", "guess", "You write short notes");
    changeFacts("job", () => markWrong("job", "guess", fact, true));
    expect(words("job").short).toBe(false);
    changeWordsAndFacts("job", { short: true }, "on");
    expect(factIn("job", "guess", "You write short notes").wrong).toBe(false);
  });
});

describe("a fact that is also something to leave out", () => {
  const never = () => rulesStores.of("job").get().saved.never;

  it("goes from How we choose when it is forgotten", () => {
    const fact = factIn("job", "told", "No unpaid work");
    const { undo } = changeFacts("job", () => forgetFact("job", "told", fact));
    expect(never()).toEqual(["Night shifts"]);
    undo();
    expect(never()).toEqual(["Unpaid work", "Night shifts"]);
  });

  it("goes from the facts when the rule goes, and comes back with it", () => {
    const set = (list: string[]) =>
      rulesStores.change("job", (state) => ({ ...state, saved: { ...state.saved, never: list } }));
    set(["Night shifts"]);
    matchNever("job");
    expect(toldTexts("job")).not.toContain("No unpaid work");
    set(["Night shifts", "Unpaid work"]);
    matchNever("job");
    expect(toldTexts("job")).toContain("No unpaid work");
  });
});

describe("an answer that says the opposite of a fact", () => {
  const ASK = "Who is your happiest customer?";

  it("names only the customer you allow", () => {
    const undo = saveAnswer("find", ASK, "Saltbox Retail");
    expect(toldTexts("find")).toContain("Name only Saltbox Retail");
    expect(toldTexts("find")).not.toContain("Do not name other customers");
    undo();
    expect(toldTexts("find")).toContain("Do not name other customers");
  });

  it("goes back when the answer is nobody", () => {
    saveAnswer("find", ASK, "Saltbox Retail");
    saveAnswer("find", ASK, "Nobody yet");
    expect(toldTexts("find")).toContain("Do not name other customers");
  });

  it("doubts a guess you said no to", () => {
    saveAnswer("meet", "Do you want to start something?", "No, only learn");
    expect(factIn("meet", "guess", "You may want to start something").wrong).toBe(true);
    saveAnswer("map", "Do you want to sell or to learn?", "Learn");
    expect(factIn("map", "guess", "You may want a job in health").wrong).toBe(true);
    saveAnswer("map", "Do you want to sell or to learn?", "Find a job there");
    expect(factIn("map", "guess", "You may want a job in health").wrong).toBe(false);
  });
});
