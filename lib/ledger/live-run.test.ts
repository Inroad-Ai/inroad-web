import { describe, expect, it } from "vitest";

import { DATA } from "./data";
import {
  FIRST_SECONDS,
  axisLength,
  clockAt,
  foundAt,
  helpersAt,
  lengthText,
  secondsDone,
  wordsToSkip,
} from "./live-run";
import { RUN_LENGTH } from "./live-script";
import { PIPELINE_KEYS } from "./types";

const run = { status: "running", startedAt: "08:10", base: 54, since: 1000, orders: [] } as const;

describe("a run", () => {
  it("counts from the last start and stops at the end", () => {
    expect(secondsDone({ ...run, orders: [] }, 11_000)).toBe(64);
    expect(secondsDone({ ...run, orders: [] }, 900_000)).toBe(RUN_LENGTH);
    expect(secondsDone({ ...run, orders: [], status: "paused" }, 900_000)).toBe(54);
  });

  it("writes times in plain words", () => {
    expect(lengthText(54)).toBe("54 seconds");
    expect(lengthText(61.9)).toBe("1 minute 1 second");
    expect(lengthText(120)).toBe("2 minutes");
    expect(clockAt("08:10", 40)).toBe("08:10:40");
    expect(axisLength(54)).toBe(60);
  });
});

describe.each(PIPELINE_KEYS)("%s", (pipeline) => {
  const live = DATA[pipeline].live;

  it("starts as drawn and ends with every helper done", () => {
    const first = helpersAt(pipeline, live.helpers, FIRST_SECONDS);
    expect(first.map((helper) => helper.text)[0]).toBe(live.helpers[0]?.now);
    const end = helpersAt(pipeline, live.helpers, RUN_LENGTH + 1);
    expect(end.every((helper) => !helper.working)).toBe(true);
  });

  it("finds more as time passes", () => {
    expect(foundAt(pipeline, live.found, 0, [])).toHaveLength(0);
    expect(foundAt(pipeline, live.found, FIRST_SECONDS, [])[2]?.why).toBe("");
    expect(foundAt(pipeline, live.found, RUN_LENGTH, []).every((entry) => entry.fit)).toBe(true);
  });
});

describe.each(PIPELINE_KEYS)("helpers for %s", (pipeline) => {
  it("always has somebody at work until the run ends", () => {
    const idle = Array.from({ length: RUN_LENGTH }, (_, second) => second).filter(
      (second) =>
        !helpersAt(pipeline, DATA[pipeline].live.helpers, second).some((helper) => helper.working),
    );
    expect(idle).toEqual([]);
  });
});

describe("orders", () => {
  it("reads what to leave out", () => {
    expect(wordsToSkip("Skip hotels")).toEqual(["hotel"]);
    expect(wordsToSkip("no energy companies")).toEqual(["energy"]);
    expect(wordsToSkip("only paid ones")).toEqual([]);
  });

  it("marks what an order leaves out", () => {
    const found = foundAt("find", DATA.find.live.found, RUN_LENGTH, ["Skip hotels"]);
    expect(found.map((entry) => entry.skippedBy)).toEqual(["Skip hotels", "", ""]);
  });
});
