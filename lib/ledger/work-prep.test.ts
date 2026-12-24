import { afterEach, describe, expect, it } from "vitest";

import { resetLedgerPreview } from "./create-store";
import { workStore } from "./work";
import { AFTER, ensureLetter } from "./work-letters";
import {
  MAIN_CALL,
  NO_NOTES,
  calendarFile,
  callFor,
  changeNotes,
  prepStores,
  readWhen,
  tellHowItWent,
  todosOf,
  toggleTodo,
} from "./work-prep";

const items = () => workStore("find").get().items;
const main = () => {
  const call = callFor("find", items(), "");
  if (!call) throw new Error("no call");
  return call;
};
const notes = () => prepStores.of("find").get()[MAIN_CALL] ?? NO_NOTES;

afterEach(() => resetLedgerPreview());

describe("which call", () => {
  it("opens the planned one, a plan for another company, or nothing on the map", () => {
    expect(main().id).toBe(MAIN_CALL);
    const other = callFor("find", items(), "willow-air");
    expect(other?.company).toBe("Willow Air");
    expect(other?.prep.when).toBe("");
    expect(callFor("map", workStore("map").get().items, "")).toBeNull();
  });
});

describe("before the call", () => {
  it("ticks and unticks, and keeps what the person added", () => {
    const { prep } = main();
    const open = todosOf(prep).find((todo) => !todo.done);
    if (!open) throw new Error("everything is done");
    const state = () => todosOf(prep, notes()).find((todo) => todo.text === open.text)?.done;
    toggleTodo("find", main(), open.text);
    expect(state()).toBe(true);
    toggleTodo("find", main(), open.text);
    expect(state()).toBe(false);
    changeNotes("find", MAIN_CALL, { added: ["Water"] });
    expect(todosOf(prep, notes()).at(-1)).toEqual({ text: "Water", done: false, own: true });
  });

  it("reads a date and refuses words", () => {
    expect(readWhen("Wednesday 6 January, 15:00")).toMatchObject({ day: "6", time: "15:00" });
    expect(readWhen("soon")).toBeNull();
  });

  it("writes a calendar file with the day, the hour and the notes", () => {
    const file = calendarFile(main(), { ...NO_NOTES, notes: "Ask about visas" });
    expect(file).toContain("BEGIN:VCALENDAR");
    expect(file).toMatch(/DTSTART[^\r\n]*0106T150000/);
    expect(file).toContain("Ask about visas");
  });
});

describe("after the call", () => {
  it("saves the words, adds a task, writes the thank you, and undo clears it", () => {
    const before = workStore("find").get();
    const undo = tellHowItWent("find", main(), "Ada wants a trial");
    expect(notes().told).toBe("Ada wants a trial");
    expect(workStore("find").get().tasks).toHaveLength(before.tasks.length + 1);
    const item = items().find((entry) => entry.name === main().company);
    ensureLetter("find", `${AFTER}${item?.id ?? ""}`);
    const letter = workStore("find")
      .get()
      .messages.find((message) => message.id.startsWith(AFTER));
    expect(letter?.draft.groups[0]?.proofs[1]?.quote).toBe("Ada wants a trial");
    undo();
    expect(notes().told).toBe("");
  });
});
