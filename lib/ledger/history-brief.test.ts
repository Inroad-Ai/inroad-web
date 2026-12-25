import { beforeEach, describe, expect, it } from "vitest";

import { filterHistory } from "./history-list";
import { canUndo, takeBack } from "./history-undo";
import {
  addNote,
  alsoFound,
  briefBlocks,
  briefStore,
  changeBrief,
  quoteFrom,
  RISK_TEXT,
  NEXT_TEXT,
} from "./own-brief";
import { workStore } from "./work";
import { moveTo } from "./work-keep";
import { answerStores, askedForName, firstAnswer, sendAnswer } from "./work-reply";
import { MAIN } from "./work-threads";

const map = workStore("map");
const about = () => map.get().tasks.find((task) => task.id === "finish-your-brief")?.about;
const farah = { id: "farah-nadeem", name: "Farah Nadeem" };
const times = (text: string, word: string) => text.split(word).length - 1;

beforeEach(() => {
  map.reset();
  briefStore.reset();
  answerStores.of("map").reset();
});

describe("changes of the brief", () => {
  it("count down the gaps in the task", () => {
    expect(about()).toBe("2 gaps left");
    const undo = changeBrief({ risk: RISK_TEXT });
    expect(about()).toBe("1 gap left");
    undo();
    expect(about()).toBe("2 gaps left");
    changeBrief({ risk: RISK_TEXT });
    changeBrief({ next: NEXT_TEXT });
    expect(about()).toBe("Every part is written");
  });

  it("each get one line in History that takes back only that change", () => {
    const before = map.get().history.length;
    changeBrief({ risk: RISK_TEXT });
    addNote({ id: "lumen", text: "Lumen Sleep: a new price", source: "Their price page" });
    changeBrief({ forManager: true });
    const lines = map.get().history.slice(0, 3);
    expect(map.get().history).toHaveLength(before + 3);
    expect(lines.map((entry) => entry.detail)).toEqual([
      "Starts with the short answer now",
      "Added: Lumen Sleep: a new price",
      "Wrote what could go wrong",
    ]);
    expect(lines.every(canUndo)).toBe(true);
    expect(filterHistory(lines, "You", "Lists", "")).toHaveLength(3);
    const [, , risk] = lines;
    if (!risk) throw new Error("no line");
    takeBack("map", risk, true);
    expect(briefStore.get()).toMatchObject({ risk: "", forManager: true });
    expect(briefStore.get().notes).toHaveLength(1);
    expect(about()).toBe("2 gaps left");
    takeBack("map", risk, false);
    expect(briefStore.get().risk).toBe(RISK_TEXT);
  });
});

describe("the quote from Farah", () => {
  it("stands once, also when it is added with the name", () => {
    moveTo("map", farah, "in-your-brief");
    expect(briefStore.get().notes).toHaveLength(1);
    expect(alsoFound(briefStore.get())).toEqual([]);
    const { quote } = briefStore.get();
    expect(times(JSON.stringify(briefBlocks(briefStore.get())), quote)).toBe(1);
  });

  it("leaves with its card and comes back with it", () => {
    const { quote } = briefStore.get();
    moveTo("map", farah, "in-your-brief");
    moveTo("map", farah, "answered");
    expect(briefStore.get()).toMatchObject({ quote: "", notes: [] });
    moveTo("map", farah, "in-your-brief");
    expect(briefStore.get().quote).toBe(quote);
  });

  it("never says yes for Farah", () => {
    const asked = () => askedForName(answerStores.of("map").get(), MAIN);
    expect(asked()).toBe(false);
    expect(quoteFrom(asked())).toContain("Ask before you use the name");
    sendAnswer("map", MAIN, firstAnswer("map", MAIN));
    expect(asked()).toBe(true);
    expect(quoteFrom(asked())).toContain("We asked if we may name Farah");
  });
});
