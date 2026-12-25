import { beforeEach, describe, expect, it } from "vitest";

import { startFirstDay } from "./first-day";
import { planDelete } from "./settings-account";
import { changeSettings } from "./settings-log";
import { agreeOnSettings } from "./settings-shared";
import { daysText, saveSetting, settingsStores, withRunTime } from "./settings-store";
import type { Settings } from "./settings-store";
import { PIPELINE_KEYS } from "./types";
import type { PipelineKey } from "./types";
import { workStore } from "./work";

const all = <K extends keyof Settings>(name: K) =>
  PIPELINE_KEYS.map((key) => settingsStores.of(key).get()[name]);
const titles = (key: PipelineKey) =>
  workStore(key)
    .get()
    .history.map((entry) => entry.title);
/** Saved the old way: in one pipeline only. */
const old = (key: PipelineKey, change: Partial<Settings>) =>
  settingsStores.change(key, (settings) => ({ ...settings, ...change }));

beforeEach(() => {
  for (const key of PIPELINE_KEYS) {
    settingsStores.of(key).reset();
    workStore(key).reset();
  }
});

describe("settings of the person", () => {
  it("are the same in every pipeline, and undo brings each one back", () => {
    const before = all("city");
    const undo = changeSettings("meet", { city: "London", bigText: true });
    expect(new Set(all("city"))).toEqual(new Set(["London"]));
    expect(new Set(all("bigText"))).toEqual(new Set([true]));
    undo();
    expect(all("city")).toEqual(before);
    expect(titles("map")).not.toContain("You changed your time");
  });

  it("leaves work times to each pipeline", () => {
    saveSetting("job", { lookAt: 4 });
    expect(all("lookAt")).toEqual([8, 4, 8, 8]);
  });

  it("brings old saved data together without losing a person who is left out", () => {
    old("meet", { city: "London", bigText: true, leaveOut: ["Ada"] });
    old("find", { leaveOut: ["Ben"] });
    agreeOnSettings("map");
    expect(new Set(all("city"))).toEqual(new Set(["London"]));
    expect(new Set(all("bigText"))).toEqual(new Set([true]));
    expect(settingsStores.of("job").get().leaveOut.sort()).toEqual(["Ada", "Ben"]);
  });

  it("leaves the example people alone, but a new account has one city", () => {
    agreeOnSettings("job");
    expect(new Set(all("city")).size).toBe(2);
    startFirstDay("job");
    agreeOnSettings("job");
    expect(new Set(all("city"))).toEqual(new Set(["Karachi"]));
    expect(new Set(all("name")).size).toBe(4);
  });
});

describe("history of settings", () => {
  it("has steps about the account in every pipeline, also after setup", () => {
    planDelete("job", true);
    planDelete("meet", false);
    for (const key of PIPELINE_KEYS)
      expect(titles(key).slice(0, 2)).toEqual([
        "You stopped the delete",
        "You asked to delete your account",
      ]);
    startFirstDay("find");
    expect(titles("find")).toContain("You asked to delete your account");
  });

  it("writes one line for dragging the hours, only in that pipeline", () => {
    const { length } = titles("job");
    for (const lookAt of [7, 6, 5, 4]) changeSettings("job", { lookAt });
    changeSettings("job", { lookAt: 4 });
    changeSettings("job", { days: [true, true, true, true, true, true, false] });
    expect(titles("job")).toHaveLength(length + 1);
    expect(workStore("job").get().history[0]?.detail).toBe(
      "We look Monday to Saturday at 04:00. Messages go out until 17:00",
    );
    expect(titles("find")).not.toContain("You changed when we work");
  });
});

describe("words for the days", () => {
  it("joins days in a row", () => {
    expect(daysText([true, true, true, true, false, true, false])).toBe(
      "Monday to Thursday and Saturday",
    );
    expect(daysText([true, false, true, false, true, false, false])).toBe(
      "on Monday, Wednesday and Friday",
    );
  });

  it("puts the chosen time in a sentence", () => {
    const text = "We start again tomorrow at 08:00. You can also start now.";
    const settings = { ...settingsStores.of("job").get(), lookAt: 4 };
    expect(withRunTime(text, settings)).toBe(
      "We start again tomorrow at 04:00. You can also start now.",
    );
    const days = [true, false, false, true, false, false, false];
    expect(withRunTime(text, { ...settings, days })).toContain("again on Thursday at 04:00.");
    expect(withRunTime(text, { ...settings, days: days.map(() => false) })).toContain(
      "every day is off",
    );
  });
});
