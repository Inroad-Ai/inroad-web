import { describe, expect, it } from "vitest";

import { answerQuestion } from "./chat-answer";
import type { ChatAction } from "./chat-types";
import { answerSchema } from "./chat-types";
import { plainText, richText } from "./chat-rich";
import { EARLIER, FIRST_QUESTIONS, pageQuestions } from "./chat-suggest";
import { DATA } from "./data";
import { PIPELINE_KEYS } from "./types";
import type { PipelineKey } from "./types";
import { workStore } from "./work";
import { ensureLetter } from "./work-letters";

const ask = (pipeline: PipelineKey, question: string, about = "") =>
  answerQuestion(pipeline, workStore(pipeline).get(), question, about);

const PAGES = ["home", "list", "write", "reply", "board", "reports"];
const offered = (pipeline: PipelineKey) => [
  DATA[pipeline].answer.question,
  ...DATA[pipeline].answer.followUps.filter((question) => !/both now/.test(question)),
  ...EARLIER[pipeline],
  ...FIRST_QUESTIONS[pipeline].map((entry) => entry.question),
  ...PAGES.flatMap((page) => pageQuestions(page)),
  ...(pipeline === "map" ? pageQuestions("mmap") : []),
];

function reachable(pipeline: PipelineKey, action: ChatAction): boolean {
  const work = () => workStore(pipeline).get();
  if (action.kind === "message") {
    ensureLetter(pipeline, action.id);
    return work().messages.some((message) => message.id === action.id);
  }
  if (action.kind === "item") return work().items.some((item) => item.name === action.name);
  if (action.kind === "write")
    return action.names.every((name) => work().items.some((item) => item.name === name));
  return true;
}

describe.each(PIPELINE_KEYS)("answers for %s", (pipeline) => {
  it("knows every question the product offers", () => {
    const missed = offered(pipeline).filter((question) => {
      const { known, text } = ask(pipeline, question);
      return !known && text.startsWith("I do not know that");
    });
    expect(missed).toEqual([]);
  });

  it("only offers buttons that lead somewhere", () => {
    const dead = offered(pipeline).flatMap((question) => {
      const { buttons, list } = ask(pipeline, question);
      const actions = [
        ...buttons.map((entry) => entry.action),
        ...(list?.rows.flatMap((row) => row.action ?? []) ?? []),
      ];
      return actions
        .filter((action) => !reachable(pipeline, action))
        .map((action) => `${question}: ${JSON.stringify(action)}`);
    });
    expect(dead).toEqual([]);
  });

  it("gives answers that can be saved, in plain characters", () => {
    for (const question of offered(pipeline)) {
      const result = ask(pipeline, question);
      expect(answerSchema.safeParse(result).success).toBe(true);
      expect(result.text).not.toMatch(/[\u2014\u00b7!]|undefined|NaN|\.\./);
    }
  });

  it("says so when it does not know", () => {
    const result = ask(pipeline, "What colour is the moon?");
    expect(result.known).toBe(false);
    expect(result.text).toContain("I do not know that");
  });
});

describe("answers", () => {
  it("compares two companies by name", () => {
    const result = ask("find", "Is Kestrel better than Stonegate?");
    expect(result.table?.head).toEqual(["", "Kestrel Travel", "Stonegate Rail"]);
    expect(result.text).toContain("Kestrel Travel");
  });

  it("knows what this one means", () => {
    expect(ask("find", "Why does this fit?", "Willow Air").text).toContain("Willow Air");
  });

  it("follows the talk before it", () => {
    const work = workStore("find").get();
    const before = answerQuestion("find", work, DATA.find.answer.question);
    const result = answerQuestion("find", work, "Write to both now", "", before);
    expect(result.text).toContain("Willow Air");
    expect(result.buttons[0]?.action.kind).toBe("message");
  });

  it("finds words in the list", () => {
    const result = ask("find", "Anything about insurance?");
    expect(result.list?.rows.map((row) => row.name)).toContain("Amber Insurance");
    expect(result.buttons[0]?.action).toEqual({ kind: "find", word: "insurance" });
  });

  it("never claims to have read a file", () => {
    expect(ask("find", "What waits for me?", "prices.pdf").text).toContain("cannot open files");
  });
});

describe("rich text", () => {
  it("makes words bold and leaves other tags as text", () => {
    expect(richText("Try <b>this</b> <i>now</i>")).toEqual([
      [
        { text: "Try ", bold: false },
        { text: "this", bold: true },
        { text: " <i>now</i>", bold: false },
      ],
    ]);
    expect(plainText("One <b>two</b>\nthree")).toBe("One two\nthree");
  });
});

describe("who and how many", () => {
  it("names who pays in the part we just talked about", () => {
    const work = workStore("map").get();
    const before = answerQuestion("map", work, "Tell me about mental health");
    expect(answerQuestion("map", work, "Who pays for it?", "", before).text).toContain("Employers");
  });

  it("says so when no page tells who pays", () => {
    expect(ask("map", "Who pays for pharmacy?").known).toBe(false);
  });

  it("reminds somebody else, not the same one again", () => {
    const work = workStore("find").get();
    const before = answerQuestion("find", work, "Why did Tomas not answer?");
    const other = answerQuestion("find", work, "Who else should I remind?", "", before);
    expect(other.list?.rows.map((row) => row.name)).not.toContain("Larkspur Hotels");
  });

  it("counts what the question asks for", () => {
    expect(ask("find", "How many tasks do I have?").text).toContain("6 tasks");
    expect(ask("find", "How many companies are there?").text).toContain("18 companies");
  });
});
