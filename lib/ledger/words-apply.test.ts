import { beforeEach, describe, expect, it } from "vitest";

import { DATA } from "./data";
import { workNow } from "./rules-order";
import { settingsStores } from "./settings-store";
import { PIPELINE_KEYS } from "./types";
import type { PipelineKey } from "./types";
import { answerNow, keepCut } from "./words-apply";
import { writeExample } from "./words-example";
import { wordsStores } from "./words-store";
import type { Words } from "./words-store";
import { sendMessage, waitingMessages, workStore } from "./work";
import { ANSWER, ensureLetter } from "./work-letters";
import { firstAnswer } from "./work-reply";
import { MAIN } from "./work-threads";
import { NO_WISHES } from "./draft-refine";
import { saveEdit, setWishes, wishesOf, writingStores } from "./work-write";

beforeEach(() => {
  for (const pipeline of PIPELINE_KEYS) {
    workStore(pipeline).reset();
    wordsStores.of(pipeline).reset();
    writingStores.of(pipeline).reset();
  }
});

const rule = (pipeline: PipelineKey, change: Partial<Words>) =>
  wordsStores.of(pipeline).set((words) => ({ ...words, ...change }));
const waiting = (pipeline: PipelineKey) => waitingMessages(workNow(pipeline));
const texts = (pipeline: PipelineKey, id: string) =>
  workNow(pipeline)
    .messages.find((message) => message.id === id)
    ?.draft.body.map((line) => line.text) ?? [];

describe("writing rules in the messages that wait", () => {
  it.each(PIPELINE_KEYS)("leaves the first message of %s as it was written", (pipeline) => {
    const { draft } = DATA[pipeline];
    expect(waiting(pipeline).find((message) => message.draft.to === draft.to)?.draft).toEqual(
      draft,
    );
  });

  it.each(PIPELINE_KEYS)("never has more than four lines for %s", (pipeline) => {
    expect(waiting(pipeline).every(({ draft }) => draft.body.length <= 4)).toBe(true);
  });

  it.each(PIPELINE_KEYS)("says in the example what the message says, for %s", (pipeline) => {
    rule(pipeline, {
      freeTime: true,
      hello: "Hey",
      goodbye: "Cheers,",
      avoid: [{ word: "helper", instead: "assistant" }],
      own: ["Always write: I can call on Thursday."],
    });
    const raw = workStore(pipeline).get().messages[0];
    if (!raw) throw new Error("no message");
    const example = writeExample(
      pipeline,
      raw.draft,
      wordsStores.of(pipeline).get(),
      settingsStores.of(pipeline).get(),
    );
    expect(example.lines.map((line) => line.text)).toEqual(texts(pipeline, raw.id));
    expect(example.greeting.text).toBe(workNow(pipeline).messages[0]?.draft.greeting);
    for (const { draft } of waiting(pipeline))
      expect(draft.body.map((line) => line.text)).toContain("I can call on Thursday.");
  });

  it("changes the email to Elena and the answer to Juniper Bank", () => {
    rule("find", {
      freeTime: true,
      hello: "Hey",
      avoid: [{ word: "helper", instead: "assistant" }],
      own: ["Always write: I can call on Thursday."],
    });
    const elena = waiting("find").find(({ draft }) => draft.to === "Elena Ruiz")?.draft;
    expect(elena?.greeting).toBe("Hey Elena,");
    const text = elena?.body.map((line) => line.text).join(" ") ?? "";
    expect(text).toContain("Your assistant already answers");
    expect(text).toContain("I am free on Thursday at 11:00 or 15:00.");
    ensureLetter("find", `${ANSWER}juniper-bank`);
    expect(texts("find", `${ANSWER}juniper-bank`)).toContain("I can call on Thursday.");
    expect(texts("find", `${ANSWER}juniper-bank`).join(" ")).not.toContain("I am free on");
  });

  it("does not change what already went out", () => {
    const [first] = waiting("find");
    if (!first) throw new Error("no message");
    sendMessage("find", first.id, "", first.draft);
    rule("find", { hello: "Hey", own: ["Always write: I can call on Thursday."] });
    const now = workNow("find").messages.find(({ id }) => id === first.id);
    expect(now?.draft).toEqual(first.draft);
  });

  it("leaves a text alone that was written by hand", () => {
    const [first] = waiting("find");
    if (!first) throw new Error("no message");
    saveEdit("find", first, "Dear Elena,\n\nOne.\n\nTwo.", "Hello");
    rule("find", { hello: "Hey", own: ["Always write: I can call on Thursday."] });
    expect(texts("find", first.id)).toEqual(["One.", "Two."]);
  });

  it("keeps a line of a rule out once it was taken out of one message", () => {
    rule("find", { own: ["Always write: I can call on Thursday."] });
    const [first] = waiting("find");
    if (!first) throw new Error("no message");
    const removed = ["I can call on Thursday."];
    setWishes("find", first, { ...NO_WISHES, removed });
    expect(texts("find", first.id)).not.toContain(removed[0]);
    const [again] = waiting("find");
    if (!again) throw new Error("no message");
    setWishes("find", again, { ...wishesOf("find", again), removed: [] });
    expect(texts("find", first.id)).toContain(removed[0]);
  });

  it("puts the rules in the open answer, once, and lets one line go", () => {
    const saved = firstAnswer("find", MAIN);
    const who = DATA.find.thread.who;
    expect(answerNow("find", who, saved, wordsStores.of("find").get())).toBe(saved);
    rule("find", { hello: "Hey", own: ["Always write: I can call on Thursday."] });
    const words = wordsStores.of("find").get();
    const shown = answerNow("find", who, saved, words);
    expect(shown.greeting).toBe("Hey Priya,");
    expect(answerNow("find", who, shown, words).lines).toEqual(shown.lines);
    const without = {
      ...shown,
      lines: shown.lines.filter((line) => line.text !== "I can call on Thursday."),
    };
    const kept = answerNow("find", who, keepCut(saved, shown, without), words);
    expect(kept.lines).toEqual(without.lines);
  });
});
