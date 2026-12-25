import { afterEach, describe, expect, it } from "vitest";

import { APPS } from "./connections-data";
import { connectionStores, disconnect } from "./connections-store";
import { resetLedgerPreview } from "./create-store";
import { saveSetting, settingsStores } from "./settings-store";
import { deliver, saveOpenLetter } from "./setup-deliver";
import { messageOf, SEND_AT } from "./setup-send";
import { endFor, signAs } from "./setup-sign";
import { isLeftOut, shownStop, triedStore } from "./setup-stop";
import { uiStore } from "./ui-store";
import { workStore } from "./work";
import { answerStores } from "./work-reply";

const state = () => ({
  settings: settingsStores.of("find").get(),
  connections: connectionStores.of("find").get(),
  work: workStore("find").get(),
  answers: answerStores.of("find").get(),
});
const open = () => {
  const { id, draft } = saveOpenLetter("find");
  if (!draft) throw new Error("No first message");
  return { id, draft };
};
const saved = () => messageOf(workStore("find").get(), open().id);
const reason = () => shownStop(state(), open().id, triedStore.get());

afterEach(() => {
  resetLedgerPreview();
  triedStore.reset();
  uiStore.reset();
});

describe("sending the first message", () => {
  it("sends when nothing speaks against it", () => {
    deliver("find");
    expect(saved()?.status).toBe("sent");
    expect(reason()).toBeNull();
  });

  it("stops for a person on the left out list and goes when they are off it", () => {
    const undo = saveSetting("find", { leaveOut: [open().draft.to] });
    expect(isLeftOut("find", open().id)).toBe(true);
    deliver("find", SEND_AT);
    expect(saved()?.status).toBe("waiting");
    expect(uiStore.get().toast).toBeNull();
    expect(reason()?.kind).toBe("left");
    undo();
    expect(reason()).toBeNull();
    deliver("find", SEND_AT);
    expect(saved()).toMatchObject({ status: "scheduled", sendAt: SEND_AT });
  });

  it("stops while Gmail is off, also for a message that was planned before", () => {
    deliver("find", SEND_AT);
    const gmail = APPS.find((app) => app.name === "Gmail");
    if (!gmail) throw new Error("Gmail is gone");
    disconnect("find", gmail);
    expect(reason()).toEqual({ kind: "email", connected: false, app: "Gmail" });
    deliver("find");
    expect(saved()?.status).toBe("scheduled");
  });

  it("offers the next free day when today is full", () => {
    saveSetting("find", { dayMost: 0 });
    deliver("find");
    expect(saved()?.status).toBe("waiting");
    expect(reason()).toMatchObject({ kind: "limit", most: 0, day: "Today" });
  });
});

describe("the end of the first message", () => {
  it("is the saved one, and a new name takes the place of the example person", () => {
    expect(saveOpenLetter("find").text?.sign).toBe("Thank you,\nSara Malik\nFounder, Fernlight");
    signAs("Mina Holt");
    expect(saveOpenLetter("find").text?.sign).toBe("Thank you,\nMina Holt");
    expect(endFor("", state().settings)).toBe("");
  });
});
