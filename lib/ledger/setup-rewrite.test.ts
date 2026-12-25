import { describe, expect, it } from "vitest";

import { readWish, readWishes } from "./setup-rewrite";
import { NEW_LETTER } from "./setup-run";
import { applyWishes } from "./setup-wishes";

const LINES = ["You asked for a tool.", "We built one.", "Would a short call help?"].map(
  (text) => ({ text, proofId: "", fresh: false }),
);
const added = (wish: string) => {
  const found = readWish(wish, LINES);
  return found.kind === "add" ? found.line : found.kind;
};

describe("plain wishes about a message", () => {
  it.each([
    ["ask for a 15 minute call on Thursday", "Could we have a 15 minute call on Thursday?"],
    ["please ask for a call", "Could we have a call?"],
    ["I want to ask for a meeting next week", "Could we have a meeting next week?"],
    ["ask if they are free on Friday", "Are you free on Friday?"],
    ["ask to meet on Monday", "Could we meet on Monday?"],
    ["mention my talk in Lahore", "I also wanted to mention my talk in Lahore."],
    ["mention that we work with banks", "We work with banks."],
    ["say that I can call on Thursday", "I can call on Thursday."],
    ["say thanks", "Thank you for your time."],
  ])("%s", (wish, line) => expect(added(wish)).toBe(line));

  it.each([
    ["shorter", "Shorter"],
    ["this is too long", "Shorter"],
    ["make it more friendly", "Warmer"],
    ["less formal please", "Warmer"],
  ])("%s", (wish, tone) => expect(readWish(wish, LINES)).toEqual({ kind: "tone", tone }));

  it.each(["banana", "make it funny", "I do not like it", "make it more formal"])(
    "says plainly that nothing changed for: %s",
    (wish) => {
      const found = readWish(wish, LINES);
      expect(found.kind === "unknown" && found.why).toMatch(/nothing changed/);
    },
  );

  it("does both halves of one wish", () => {
    const found = readWishes("make it more friendly and ask for a call", LINES);
    const { part, said } = applyWishes(NEW_LETTER, LINES, found);
    expect(part.tone).toBe("Warmer");
    expect(part.added).toEqual(["Could we have a call?"]);
    expect(said).toHaveLength(2);
  });

  it("keeps one sentence with an and in it whole", () => {
    expect(readWishes("say that I am free on Friday and can call", LINES)).toHaveLength(1);
  });
});
