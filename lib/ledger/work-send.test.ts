import { afterEach, describe, expect, it } from "vitest";

import { APPS } from "./connections-data";
import { connectionStores, disconnect, saveUses } from "./connections-store";
import { resetLedgerPreview } from "./create-store";
import { saveSetting, settingsStores } from "./settings-store";
import type { PipelineKey } from "./types";
import { sendMessage, waitingMessages, workStore } from "./work";
import { answerStores, firstAnswer, sendAnswer } from "./work-reply";
import {
  countOn,
  endLines,
  endText,
  leftOutBy,
  receiverOf,
  sendStop,
  threadReceiver,
} from "./work-send";
import { MAIN, threadFor } from "./work-threads";

const stateOf = (pipeline: PipelineKey) => ({
  settings: settingsStores.of(pipeline).get(),
  connections: connectionStores.of(pipeline).get(),
  work: workStore(pipeline).get(),
  answers: answerStores.of(pipeline).get(),
});
const waiting = (at = 0) => {
  const message = waitingMessages(workStore("find").get()).filter((entry) => entry.draft.email)[at];
  if (!message) throw new Error("No message waits");
  return message;
};
const receiver = (at = 0) => {
  const { id, about, draft } = waiting(at);
  return receiverOf(id, about, draft);
};
const gmail = () => {
  const app = APPS.find((entry) => entry.name === "Gmail");
  if (!app) throw new Error("Gmail is gone");
  return app;
};

afterEach(() => resetLedgerPreview());

describe("the end of a message", () => {
  it("uses the thank you line, the name and the extra line", () => {
    expect(endText(stateOf("find").settings)).toBe("Thank you,\nSara Malik\nFounder, Fernlight");
    saveSetting("find", { signOff: "Warm wishes,", name: "Sara M.", line: "Fernlight" });
    expect(endText(stateOf("find").settings)).toBe("Warm wishes,\nSara M.\nFernlight");
  });

  it("leaves no empty line when a part is empty", () => {
    expect(endLines({ signOff: "", name: "Sara", line: " " })).toEqual(["Sara"]);
  });
});

describe("the left out list", () => {
  const who = { names: ["Elena Ruiz", "Marlow Energy"], email: "elena@marlow.example" };

  it("finds a person, a company and an email, in any case", () => {
    expect(leftOutBy(["elena ruiz"], who)).toBe("elena ruiz");
    expect(leftOutBy(["Marlow Energy"], who)).toBe("Marlow Energy");
    expect(leftOutBy(["Somebody, ELENA@marlow.example"], who)).not.toBe("");
    expect(leftOutBy(["@marlow.example"], who)).not.toBe("");
  });

  it("lets everybody else through", () => {
    expect(leftOutBy(stateOf("find").settings.leaveOut, who)).toBe("");
    expect(leftOutBy(["Elena", "lena@marlow.example", ""], who)).toBe("");
  });

  it("stops the message, now and later, until the person is off the list", () => {
    const undo = saveSetting("find", { leaveOut: [waiting().about] });
    expect(sendStop(stateOf("find"), receiver())?.kind).toBe("left");
    expect(sendStop(stateOf("find"), receiver(), "Tomorrow 09:00")?.kind).toBe("left");
    undo();
    expect(sendStop(stateOf("find"), receiver())).toBeNull();
  });

  it("stops an answer to a company too", () => {
    const { who: name, role } = threadFor("find", MAIN);
    saveSetting("find", { leaveOut: [role.split(", ").at(-1) ?? ""] });
    expect(sendStop(stateOf("find"), threadReceiver(MAIN, name, role))?.kind).toBe("left");
  });
});

describe("the email account", () => {
  it("stops messages and answers while Gmail is off", () => {
    const undo = disconnect("find", gmail());
    expect(sendStop(stateOf("find"), receiver())).toEqual({
      kind: "email",
      connected: false,
      app: "Gmail",
    });
    const { who, role } = threadFor("find", MAIN);
    expect(sendStop(stateOf("find"), threadReceiver(MAIN, who, role))?.kind).toBe("email");
    undo();
    expect(sendStop(stateOf("find"), receiver())).toBeNull();
  });

  it("says so when Gmail is connected but may not send", () => {
    saveUses("find", gmail(), ["read"]);
    expect(sendStop(stateOf("find"), receiver())).toEqual({
      kind: "email",
      connected: true,
      app: "Gmail",
    });
  });

  it("does not matter for a message the person sends by hand", () => {
    disconnect("find", gmail());
    expect(sendStop(stateOf("find"), { ...receiver(), email: "", byHand: true })).toBeNull();
  });
});

describe("the most messages in one day", () => {
  it("offers tomorrow when today is full", () => {
    saveSetting("find", { dayMost: 2 });
    sendMessage("find", waiting().id);
    expect(sendStop(stateOf("find"), receiver())).toBeNull();
    sendAnswer("find", MAIN, firstAnswer("find", MAIN));
    expect(countOn(stateOf("find"), "Today")).toBe(2);
    expect(sendStop(stateOf("find"), receiver())).toEqual({
      kind: "limit",
      most: 2,
      day: "Today",
      next: "Tomorrow 09:00",
    });
    expect(sendStop(stateOf("find"), receiver(), "Tomorrow 09:00")).toBeNull();
  });

  it("counts planned messages on their own day and moves on when that day is full", () => {
    saveSetting("find", { dayMost: 1 });
    sendMessage("find", waiting().id, "Today 16:00");
    sendMessage("find", waiting().id, "Tomorrow at 09:00");
    const stop = sendStop(stateOf("find"), receiver());
    expect(stop?.kind === "limit" && stop.next).toBe("Wednesday 09:00");
  });

  it("does not count the planned message itself when it goes now", () => {
    saveSetting("find", { dayMost: 1 });
    const planned = receiver();
    sendMessage("find", planned.id, "Today 16:00");
    expect(sendStop(stateOf("find"), planned)).toBeNull();
  });
});
