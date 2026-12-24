import { describe, expect, it } from "vitest";

import { PANEL_ACTIONS } from "./actions-panel";
import { answerQuestion } from "./chat-answer";
import { PIPELINE_KEYS } from "./types";
import { workStore } from "./work";
import { ensureLetter } from "./work-letters";

describe("things the Ask panel offers to do", () => {
  it.each(PIPELINE_KEYS)("knows an answer to every question in %s", (pipeline) => {
    for (const { action } of PANEL_ACTIONS[pipeline]) {
      if (action.kind !== "ask") continue;
      const answer = answerQuestion(pipeline, workStore(pipeline).get(), action.question);
      expect(answer.known, action.question).toBe(true);
      expect(answer.buttons.length, action.question).toBeGreaterThan(0);
    }
  });

  it.each(PIPELINE_KEYS)("opens a letter that exists in %s", (pipeline) => {
    for (const { action } of PANEL_ACTIONS[pipeline]) {
      if (action.kind !== "message") continue;
      ensureLetter(pipeline, action.id);
      const { messages } = workStore(pipeline).get();
      expect(messages.map((message) => message.id)).toContain(action.id);
    }
  });

  it("names every job that closes this week", () => {
    const work = workStore("job").get();
    const { text } = answerQuestion("job", work, "Which jobs close this week?");
    expect(text).toMatch(/^2 jobs close this week\./);
  });
});
