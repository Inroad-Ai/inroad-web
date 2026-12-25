import { afterEach, describe, expect, it } from "vitest";

import { DATA, EXTRAS } from "./data";
import { changeStage, stagesOf } from "./list-actions";
import { resumeStore } from "./own-resume";
import { lettersLike, reportTips } from "./reports-ideas";
import type { PipelineKey } from "./types";
import { PIPELINE_KEYS } from "./types";
import { sendMessage, workStore } from "./work";

const start = Object.fromEntries(PIPELINE_KEYS.map((key) => [key, workStore(key).get()]));
afterEach(() =>
  PIPELINE_KEYS.forEach((key) => {
    const before = start[key];
    if (before) workStore(key).set(before);
  }),
);

const tips = (pipeline: PipelineKey) =>
  reportTips(pipeline, EXTRAS[pipeline].reportIdeas, workStore(pipeline).get(), resumeStore.get());
const letters = (pipeline: PipelineKey) =>
  tips(pipeline).flatMap(({ title, action }) =>
    action.kind === "letter" ? [{ title, id: action.id }] : [],
  );

describe.each(PIPELINE_KEYS)("what to do with the report for %s", (pipeline) => {
  it("names two letters that exist", () => {
    expect(lettersLike(pipeline, workStore(pipeline).get())).toHaveLength(2);
  });

  it("never opens the message page without saying which message", () => {
    for (const { action } of tips(pipeline))
      expect(action).not.toEqual({ kind: "page", page: "write" });
  });

  it("only names a company whose own letter opens and still waits", () => {
    for (const card of DATA[pipeline].board[0]?.cards ?? []) {
      for (const { title, id } of letters(pipeline)) {
        const message = workStore(pipeline)
          .get()
          .messages.find((entry) => entry.id === id);
        expect(message?.status).toBe("waiting");
        expect(title).toContain(message?.about);
      }
      sendMessage(pipeline, card.id);
      expect(letters(pipeline).map(({ id }) => id)).not.toContain(card.id);
    }
    expect(letters(pipeline)).toEqual([]);
  });
});

describe("advice about somebody who already answered", () => {
  it("makes room for the next company", () => {
    expect(tips("find")[0]?.title).toBe("Write to Willow Air first");
    const willow = DATA.find.items.find((item) => item.name === "Willow Air");
    if (!willow) throw new Error("no Willow Air");
    const undo = changeStage("find", willow, stagesOf("find")[2] ?? "");
    expect(tips("find")[0]?.title).toBe("Write to Stonegate Rail next");
    undo();
    expect(tips("find")[0]?.title).toBe("Write to Willow Air first");
  });
});
