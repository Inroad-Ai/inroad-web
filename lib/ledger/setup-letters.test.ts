import { beforeEach, describe, expect, test } from "vitest";

import { INFO } from "./data";
import { bodyText, finishLetter, letterText, rowDraft } from "./setup-letters";
import { readWish } from "./setup-rewrite";
import { NEW_LETTER } from "./setup-run";
import { keepMessage, leaveOut, messageId, messageOf, saveWords, SEND_AT } from "./setup-send";
import { PIPELINE_KEYS } from "./types";
import { sendMessage, workStore } from "./work";

const draft = INFO.find.draft;
const SIGN = "Thank you,\nSara Malik\nFounder, Fernlight";

describe("the written message", () => {
  test.each(PIPELINE_KEYS)("%s has a message or an honest gap for every result", (key) => {
    INFO[key].rows.forEach((_, row) => {
      const written = rowDraft(key, row);
      const text = written ?? rowDraft(key, row, "we helped a team like yours");
      expect(text?.body.length).toBeGreaterThan(1);
      const known = new Set(text?.groups.flatMap((group) => group.proofs.map((entry) => entry.id)));
      for (const entry of text?.body ?? [])
        if (entry.proofId) expect(known).toContain(entry.proofId);
    });
    expect(rowDraft(key, 0)).toBe(INFO[key].draft);
  });
  test("tone, an added line and a removed line", () => {
    const short = finishLetter(draft, { ...NEW_LETTER, tone: "Shorter" }, SIGN);
    expect(short.lines).toHaveLength(3);
    const more = finishLetter(draft, { ...NEW_LETTER, added: ["I am free on Tuesday."] }, SIGN);
    expect(more.lines.at(-2)).toMatchObject({ text: "I am free on Tuesday.", fresh: true });
    const less = finishLetter(draft, { ...NEW_LETTER, removed: [draft.body[1]?.text ?? ""] }, SIGN);
    expect(less.lines).toHaveLength(draft.body.length - 1);
  });
  test("editing by hand keeps the proof only while the fact is the same", () => {
    const text = bodyText(finishLetter(draft, NEW_LETTER, SIGN));
    const same = finishLetter(draft, { ...NEW_LETTER, edited: text }, SIGN);
    expect(same.lines.map((entry) => entry.proofId)).toEqual(
      draft.body.map((entry) => entry.proofId),
    );
    expect(letterText(same)).toBe(`${text}\n\n${SIGN}`);
    const wrong = finishLetter(
      draft,
      { ...NEW_LETTER, edited: text.replace("4,000", "9,000") },
      SIGN,
    );
    expect(wrong.lines[0]?.proofId).toBe("");
  });
});

describe("what a wish means", () => {
  const lines = draft.body;
  test("adds, drops, retunes and renames", () => {
    expect(readWish("Say that I am free on Tuesday or Wednesday", lines)).toEqual({
      kind: "add",
      line: "I am free on Tuesday or Wednesday.",
    });
    expect(readWish("make it shorter", lines)).toEqual({ kind: "tone", tone: "Shorter" });
    expect(readWish("leave out the line about the job post", lines)).toMatchObject({
      kind: "remove",
    });
    expect(readWish("change the subject to one quick question", lines)).toEqual({
      kind: "subject",
      subject: "One quick question",
    });
  });
  test("says so when it does not understand", () => {
    expect(readWish("banana", lines).kind).toBe("unknown");
    expect(readWish("remove the whales", lines).kind).toBe("unknown");
  });
});

describe("what is saved in the pipeline", () => {
  beforeEach(() => PIPELINE_KEYS.forEach((key) => workStore(key).reset()));
  test.each(PIPELINE_KEYS)("%s: written, planned, taken back and sent", (key) => {
    const text = INFO[key].draft;
    const id = messageId(key, 0, text);
    const work = () => workStore(key).get();
    keepMessage(key, 0, text);
    keepMessage(key, 0, text);
    expect(work().messages.filter((entry) => entry.id === id)).toHaveLength(1);
    expect(work().board[0]?.cards[0]?.id).toBe(id);
    saveWords(key, id, text, { ...finishLetter(text, NEW_LETTER, ""), subject: "New subject" });
    expect(messageOf(work(), id)?.draft.subject).toBe("New subject");
    const undo = sendMessage(key, id, SEND_AT);
    expect(messageOf(work(), id)?.status).toBe("scheduled");
    undo();
    expect(messageOf(work(), id)?.status).toBe("waiting");
    const before = work().history.length;
    sendMessage(key, id);
    expect(messageOf(work(), id)?.status).toBe("sent");
    expect(work().board[1]?.cards.some((card) => card.id === id)).toBe(true);
    expect(work().history).toHaveLength(before + 1);
  });
  test("left out leaves the board and says why", () => {
    keepMessage("find", 0, draft);
    leaveOut("find", 0, "larkspur-hotels", "Wrong kind of company");
    const work = workStore("find").get();
    expect(
      work.board.flatMap((column) => column.cards).some((card) => card.id === "larkspur-hotels"),
    ).toBe(false);
    expect(work.history[0]?.detail).toBe("Wrong kind of company");
  });
});
