import { afterEach, describe, expect, it } from "vitest";

import { resetLedgerPreview } from "./create-store";
import { waitingMessages, workStore } from "./work";
import { boardAfter, hintFor, moveOnBoard, progressOf } from "./work-board";
import { moveTo } from "./work-keep";

const work = () => workStore("find").get();
const sizes = () => work().board.map((column) => column.cards.length);
const cardNamed = (name: string) => {
  const card = work()
    .board.flatMap((column) => column.cards)
    .find((entry) => entry.name === name);
  if (!card) throw new Error(`no card ${name}`);
  return card;
};
const last = () => work().board.at(-1)?.id ?? "";

afterEach(() => resetLedgerPreview());

describe("moving a card", () => {
  it("takes the message out of the waiting ones, counts the customer, and undo puts it back", () => {
    const before = work();
    const undo = moveOnBoard("find", cardNamed("Willow Air").id, last());
    expect(sizes()).toEqual([5, 5, 2, 1, 2]);
    expect(waitingMessages(work())).toHaveLength(waitingMessages(before).length - 1);
    expect(progressOf("find", work()).done).toBe(2);
    expect(work().history).toHaveLength(before.history.length + 1);
    undo();
    expect(work()).toEqual(before);
  });

  it("makes the message wait again when the card goes back", () => {
    const { id } = cardNamed("Willow Air");
    const start = work();
    const gone = boardAfter("find", start, id, last(), 0);
    const back = boardAfter("find", gone, id, start.board[0]?.id ?? "", 0);
    expect(waitingMessages(back)).toHaveLength(waitingMessages(start).length);
  });

  it("never loses or doubles a card", () => {
    const total = sizes().reduce((sum, size) => sum + size, 0);
    for (const column of work().board) {
      moveOnBoard("find", cardNamed("Larkspur Hotels").id, column.id);
      expect(sizes().reduce((sum, size) => sum + size, 0)).toBe(total);
    }
  });

  it("puts the note in the brief when a card moves there on the map", () => {
    const map = workStore("map");
    const before = map.get();
    const card = before.board.find((column) => column.id === "answered")?.cards[0];
    if (!card) throw new Error("nobody answered");
    const undo = moveTo("map", card, "in-your-brief");
    const brief = map.get().board.find((column) => column.id === "in-your-brief");
    expect(brief?.cards.map((entry) => entry.id)).toContain(card.id);
    undo();
    expect(map.get()).toEqual(before);
  });
});

describe("the menu card and the hints", () => {
  it("counts from the board", () => {
    expect(progressOf("job", workStore("job").get())).toEqual({ done: 1, talking: 2 });
    expect(progressOf("meet", workStore("meet").get()).done).toBe(2);
  });

  it("drops the practice hint when nobody is in that column", () => {
    const start = workStore("job").get();
    expect(hintFor("job", start, "interview")).not.toBeNull();
    const card = start.board.find((column) => column.id === "interview")?.cards[0];
    const next = boardAfter("job", start, card?.id ?? "", start.board.at(-1)?.id ?? "", 0);
    expect(hintFor("job", next, "interview")).toBeNull();
  });
});
