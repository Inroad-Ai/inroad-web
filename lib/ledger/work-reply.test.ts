import { afterEach, describe, expect, it } from "vitest";

import { resetLedgerPreview } from "./create-store";
import { leavers } from "./list-refine";
import { openTasks, workStore } from "./work";
import { answerStores, changeAnswer, firstAnswer, pickTimes, sendAnswer } from "./work-reply";
import { CALENDAR, readDays, timeLine } from "./work-reply-times";
import { MAIN } from "./work-threads";

const first = () => firstAnswer("find", MAIN);
const offer = (lines: { text: string; proofId: string }[]) =>
  lines.filter((line) => line.proofId === CALENDAR).map((line) => line.text);

afterEach(() => resetLedgerPreview());

describe("offering times", () => {
  it("writes the picked times into one sentence", () => {
    expect(timeLine("find", ["Thu 7 11:00", "Thu 7 15:00"]).text).toContain(
      "Thursday at 11:00 or 15:00 works for me.",
    );
    expect(timeLine("find", []).text).toContain("Tell me which day suits you");
    expect(offer(pickTimes("find", first(), ["Fri 8 10:00"]).lines)).toHaveLength(1);
  });

  it("reads days from words", () => {
    const picked = ["Thu 7 11:00", "Thu 7 15:00"];
    expect(readDays("find", "offer Friday only", picked)).toEqual(["Fri 8 10:00"]);
    expect(readDays("find", "also Friday", picked)).toEqual([...picked, "Fri 8 10:00"]);
    expect(readDays("find", "not Thursday at 15:00", picked)).toEqual(["Thu 7 11:00"]);
    expect(readDays("find", "make it shorter", picked)).toBeNull();
  });
});

describe("changing and sending the answer", () => {
  it("adds one question, and does not add the same one twice", () => {
    const once = changeAnswer("map", firstAnswer("map", MAIN), "Ask for one number too");
    if (!once.ok) throw new Error(once.why);
    expect(once.answer.added).toHaveLength(1);
    expect(changeAnswer("map", once.answer, "Ask for one number too").ok).toBe(false);
  });

  it("closes the task when it is sent, and undo opens it again", () => {
    const before = workStore("find").get();
    const undo = sendAnswer("find", MAIN, first());
    expect(answerStores.of("find").get()[MAIN]?.status).toBe("sent");
    expect(openTasks(workStore("find").get())).toHaveLength(openTasks(before).length - 1);
    undo();
    expect(workStore("find").get()).toEqual(before);
    expect(answerStores.of("find").get()[MAIN]).toBeUndefined();
  });
});

describe("changing what we look for", () => {
  it("names only the items that do not match", () => {
    const { items } = workStore("find").get();
    expect(leavers("find", items, {})).toHaveLength(0);
    const gone = leavers("find", items, { fit: "Strong" });
    expect(gone.length).toBe(items.filter((item) => item.fit !== "Strong").length);
  });
});
