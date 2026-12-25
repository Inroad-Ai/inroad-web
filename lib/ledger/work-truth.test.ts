import { beforeEach, describe, expect, it } from "vitest";

import { DATA, INFO } from "./data";
import { leaveOut } from "./list-actions";
import { PIPELINE_KEYS } from "./types";
import { addItem, nextIndex, openTasks, sendMessage, waitingMessages, workStore } from "./work";
import { approvalsFor } from "./work-approvals";
import { boardLead, hintFor } from "./work-board";
import { ANSWER, REMINDER, ensureLetter } from "./work-letters";
import { nextStep } from "./work-next";
import { MAIN, threadFor } from "./work-threads";
import { offerTimes, writingStores } from "./work-write";
import { firstAnswer, sendAnswer } from "./work-reply";
import { autosNow, cardNow, weekNow } from "./work-truth";

const TOMAS = `${REMINDER}larkspur-hotels`;
const work = () => workStore("find").get();
const sentCard = () => {
  const column = work().board[1];
  const card = column?.cards.find((entry) => entry.id === "larkspur-hotels");
  if (!column || !card) throw new Error("no card");
  return cardNow("find", work(), column.id, card);
};

beforeEach(() => {
  for (const pipeline of PIPELINE_KEYS) {
    workStore(pipeline).reset();
    writingStores.of(pipeline).reset();
  }
});

describe("one truth", () => {
  it.each(PIPELINE_KEYS)("changes nothing in the example account of %s", (pipeline) => {
    const now = workStore(pipeline).get();
    for (const column of now.board)
      for (const card of column.cards)
        expect(cardNow(pipeline, now, column.id, card)).toEqual(card);
    expect(weekNow(pipeline, now).map(({ text }) => text)).toEqual(
      DATA[pipeline].week.map(({ text }) => text),
    );
  });

  it("does not count a letter that was only opened", () => {
    const before = waitingMessages(work()).length;
    ensureLetter("find", TOMAS);
    expect(waitingMessages(work())).toHaveLength(before);
    expect(boardLead("find", work())).toContain("Tomas");
  });

  it("says everywhere when a reminder goes", () => {
    ensureLetter("find", TOMAS);
    sendMessage("find", TOMAS, "Wednesday 09:00");
    expect(sentCard().sub).toBe("Reminder goes Wednesday 09:00");
    expect(boardLead("find", work())).not.toContain("Tomas needs");
    const auto = autosNow("find", work()).find(({ title }) => title.startsWith("Remind Tomas"));
    expect(auto?.when).toBe("Wednesday 09:00");
    expect(weekNow("find", work()).find(({ day }) => day.startsWith("Wed"))?.text).toContain(
      "Reminder to Tomas Berg, 09:00",
    );
  });

  it("closes the task and leaves the week once the answer is sent", () => {
    sendAnswer("find", MAIN, firstAnswer("find", MAIN));
    const monday = weekNow("find", work())[0];
    expect(monday?.done).toBe(true);
    expect(monday?.text).toContain("You answered Priya");
  });

  it("drops the task of a company that was left out, and never gives its number away", () => {
    const item = work().items.find((entry) => entry.name === "Oakfield Insurance");
    if (!item) throw new Error("no item");
    const undo = leaveOut("find", [item], "Not for me");
    expect(openTasks(work()).some((task) => task.title.includes("Oakfield"))).toBe(false);
    const index = nextIndex("find", work());
    expect(index).toBeGreaterThan(item.index);
    addItem("find", { ...item, id: "new-one", name: "New One" });
    expect(work().items.filter((entry) => entry.index === item.index)).toEqual([]);
    undo();
    expect(openTasks(work()).some((task) => task.title.includes("Oakfield"))).toBe(true);
  });

  it("shows one email once on Home", () => {
    sendAnswer("find", MAIN, firstAnswer("find", MAIN));
    const step = nextStep("find", work(), { later: [], seen: [], answers: {} });
    if (step?.target.kind !== "message") throw new Error("no message");
    const { id } = step.target;
    const list = approvalsFor("find", work(), INFO.find.draftWord, id);
    expect(list.some(({ target }) => target.kind === "message" && target.id === id)).toBe(false);
    expect(step.tag).toBe(`The first of ${waitingMessages(work()).length} emails`);
  });

  it("offers Mei a free time that is not promised to Daniel, once", () => {
    const mei = () =>
      workStore("meet")
        .get()
        .messages.find(({ id }) => id === "mei-tanaka")
        ?.draft.body.map((line) => line.text) ?? [];
    const before = mei().length;
    expect(hintFor("meet", workStore("meet").get(), "call-booked")?.detail).toBe("Fri 16:00");
    expect(
      threadFor("meet", MAIN)
        .reply.map((line) => line.text)
        .join(" "),
    ).toContain("10:00");
    offerTimes("meet", "mei-tanaka");
    offerTimes("meet", "mei-tanaka");
    expect(mei()).toHaveLength(before + 1);
    expect(mei().at(-2)).toContain("Friday at 16:00");
  });

  it("offers the same free times everywhere, and none to somebody who said March", () => {
    expect(hintFor("find", work(), "call-booked")?.detail).toBe("Thu 11:00, Thu 15:00");
    ensureLetter("find", `${ANSWER}juniper-bank`);
    const letter = work().messages.find(({ id }) => id === `${ANSWER}juniper-bank`);
    const text = letter?.draft.body.map((line) => line.text).join(" ") ?? "";
    expect(text).toContain("on 1 March");
    expect(text).not.toMatch(/\d{2}:\d{2}/);
  });
});
