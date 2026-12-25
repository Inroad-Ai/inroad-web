import { afterEach, describe, expect, it } from "vitest";

import { applyWishes, NO_WISHES, readEdit, readRefine } from "./draft-refine";
import { waitingMessages, workStore } from "./work";
import {
  alwaysWrite,
  dropMessage,
  firstToRead,
  nextToRead,
  queueOf,
  saveEdit,
  sendMessage,
  setWishes,
  takeBack,
} from "./work-write";
import { resetLedgerPreview } from "./create-store";
import { workNow } from "./rules-order";
import { wordsStores } from "./words-store";

const work = () => workStore("find").get();
const first = () => {
  const message = work().messages[0];
  if (!message) throw new Error("no message");
  return message;
};
const sizes = () => work().board.map((column) => column.cards.length);

afterEach(() => resetLedgerPreview());

describe("sending", () => {
  it("moves the card, the stage and the count, and undo puts all of it back", () => {
    const before = work();
    const { id, about } = first();
    const undo = sendMessage("find", id);
    expect(waitingMessages(work())).toHaveLength(waitingMessages(before).length - 1);
    expect(sizes()[0]).toBe((before.board[0]?.cards.length ?? 0) - 1);
    expect(work().items.find((item) => item.name === about)?.stage).toBe("Sent");
    expect(work().history[0]?.title).toContain("You sent the message");
    undo();
    expect(work()).toEqual(before);
  });
  it("keeps a planned message in the queue, last, until it is taken back", () => {
    const { id } = first();
    sendMessage("find", id, "Tomorrow 09:00");
    expect(queueOf(work()).at(-1)?.id).toBe(id);
    const planned = queueOf(work()).at(-1);
    if (planned) takeBack("find", planned);
    expect(queueOf(work())[0]?.status).toBe("waiting");
    expect(waitingMessages(work())).toHaveLength(6);
  });
  it("opens the next waiting message and stops when none is left", () => {
    const queue = queueOf(work());
    expect(nextToRead(queue, queue[0]?.id ?? "")?.id).toBe(queue[1]?.id);
    expect(nextToRead(queue, queue.at(-1)?.id ?? "")?.id).toBe(queue[0]?.id);
    expect(nextToRead(queue.slice(0, 1), queue[0]?.id ?? "")).toBeNull();
  });
  it("opens with somebody we can reach", () => {
    expect(firstToRead(queueOf(workStore("job").get()))?.about).toBe("Juniper Pay");
  });
});

describe("dropping", () => {
  it("takes a first message, its card and its company away", () => {
    const { about } = first();
    const undo = dropMessage("find", first(), "Wrong kind of company");
    expect(work().items.some((item) => item.name === about)).toBe(false);
    expect(sizes()[0]).toBe(5);
    undo();
    expect(sizes()[0]).toBe(6);
  });
});

describe("changing the text", () => {
  it("adds a line before the last one and can take it out again", () => {
    const answer = readRefine("say that I am free on Tuesday", NO_WISHES, first().draft.body);
    if (!answer.ok) throw new Error(answer.why);
    setWishes("find", first(), answer.wishes);
    expect(first().draft.body.at(-2)?.text).toBe("I am free on Tuesday.");
    const out = readRefine("leave out Tuesday", answer.wishes, first().draft.body);
    if (!out.ok) throw new Error(out.why);
    setWishes("find", first(), out.wishes);
    expect(first().draft.body.some((line) => /Tuesday/.test(line.text))).toBe(false);
  });
  it("goes shorter and back to the first text", () => {
    const { draft } = first();
    setWishes("find", first(), { ...NO_WISHES, tone: "Shorter" });
    expect(first().draft.body.length).toBeLessThan(draft.body.length);
    setWishes("find", first(), NO_WISHES);
    expect(first().draft.body).toEqual(draft.body);
  });
  it("does both halves of one wish, or says which one is not done", () => {
    const { body } = first().draft;
    const both = readRefine("make it more friendly and ask for a call", NO_WISHES, body);
    if (!both.ok) throw new Error(both.why);
    expect(both.wishes.tone).toBe("Warmer");
    expect(both.wishes.added).toHaveLength(1);
    const half = readRefine("make it shorter and bolder", NO_WISHES, body);
    expect(half.ok && half.said).toContain("Not done: “bolder”");
  });
  it("says why when it does not understand", () => {
    expect(readRefine("purple", NO_WISHES, first().draft.body).ok).toBe(false);
  });
  it("keeps the proof of a line that was edited a little and drops it for a new line", () => {
    const { draft } = first();
    const text = [draft.greeting, `${draft.body[0]?.text} Well done.`, "Something new here."];
    const edited = readEdit(draft, text.join("\n\n"), "New subject");
    expect(edited.body.map((line) => line.proofId)).toEqual([draft.body[0]?.proofId, ""]);
    expect(edited.subject).toBe("New subject");
    expect(readEdit(draft, "  ", "")).toBe(draft);
  });
  it("uses the edited text as the new start for the tone", () => {
    saveEdit("find", first(), "Hi Elena,\n\nOne.\n\nTwo.", "Hello");
    setWishes("find", first(), { ...NO_WISHES, tone: "Warmer" });
    expect(first().draft.body.map((line) => line.text)).toEqual([
      "I hope the week is going well.",
      "One.",
      "Two.",
    ]);
  });
  it("puts a line in the rules and in the other messages, and undo takes it out of both", () => {
    const before = wordsStores.of("find").get().own;
    const { others, undo } = alwaysWrite("find", "I am free on Tuesday.", first().id);
    expect(others).toBe(5);
    expect(wordsStores.of("find").get().own).toContain("Always write: I am free on Tuesday.");
    expect(workNow("find").messages[1]?.draft.body.at(-2)?.text).toBe("I am free on Tuesday.");
    undo();
    expect(wordsStores.of("find").get().own).toEqual(before);
    expect(workNow("find").messages[1]?.draft.body.at(-2)?.text).not.toBe("I am free on Tuesday.");
  });
  it("never leaves the text empty", () => {
    const { draft } = first();
    expect(applyWishes(draft, NO_WISHES)).toEqual(draft.body);
  });
});
