import { afterEach, describe, expect, it } from "vitest";

import { DATA } from "./data";
import { groupHistory } from "./history-list";
import { startShown } from "./live-run";
import { shownEntry, shownTime } from "./shown-time";
import { PIPELINE_KEYS } from "./types";
import { historyEntry } from "./work";
import { REMINDER } from "./work-letters";
import { changeWork, workStore } from "./work";
import { openRow } from "./setup-finish";
import { beginRun, resultRows, runs } from "./setup-run";
import { weekNow } from "./work-truth";

afterEach(() => PIPELINE_KEYS.forEach((key) => workStore(key).reset()));

describe("times in the chosen city", () => {
  it("leaves the example as it is in Karachi", () => {
    for (const key of PIPELINE_KEYS)
      for (const entry of DATA[key].history) expect(shownEntry(entry, "Karachi")).toEqual(entry);
  });

  it.each([
    ["08:10", "03:10"],
    ["Yesterday 21:05", "Yesterday 16:05"],
    ["Priya Raman answered at 08:02", "Priya Raman answered at 03:02"],
    ["Today, 08:02", "Today, 03:02"],
    ["28 Dec, 09:00", "28 Dec, 04:00"],
    [
      "Read again today at 08:10. We look again tomorrow at 08:00",
      "Read again today at 03:10. We look again tomorrow at 08:00",
    ],
  ])("shows %s in London as %s", (text, there) => {
    expect(shownTime(text, "London")).toBe(there);
  });

  it.each([
    ["08:10", "Yesterday 22:10"],
    ["Yesterday 08:10", "2 Jan 22:10"],
    ["Yesterday 18:20", "Yesterday 08:20"],
    ["Priya Raman answered at 08:02", "Priya Raman answered yesterday at 22:02"],
    ["Read today, 08:10", "Read yesterday, 22:10"],
    ["1 Jan, 08:00", "31 Dec, 22:00"],
  ])("moves %s to the right day in New York: %s", (text, there) => {
    expect(shownTime(text, "New York")).toBe(there);
  });

  it.each(["Just now", "Yesterday", "2 Jan", "We look again tomorrow at 08:00"])(
    "keeps %s",
    (text) => expect(shownTime(text, "New York")).toBe(text),
  );

  it("keeps the order of the old lines, and calls new lines today", () => {
    const own = historyEntry("You changed something", "");
    for (const city of ["London", "New York", "Tokyo"])
      for (const key of PIPELINE_KEYS) {
        const all = [own, ...DATA[key].history];
        const groups = groupHistory(all.map((entry) => shownEntry(entry, city)));
        expect(groups.flatMap(({ entries }) => entries.map(({ id }) => id))).toEqual(
          all.map(({ id }) => id),
        );
        expect(groups[0]?.day).toBe("Today");
        expect(groups[0]?.entries[0]?.id).toBe(own.id);
      }
  });

  it("follows the city for a run and a saved moment", () => {
    const run = { status: "running" as const, startedAt: "08:10", base: 0, since: 0, orders: [] };
    expect(startShown(run, "London")).toBe("03:10");
    expect(startShown({ ...run, began: Date.UTC(2027, 6, 1, 9) }, "London")).toBe("10:00");
    expect(shownTime("2027-07-01T09:00:00.000Z", "Karachi")).toBe("today at 14:00");
  });
});

describe("the reminders of tomorrow", () => {
  it("counts only those that still go then", () => {
    const tuesday = () => weekNow("find", workStore("find").get())[1]?.text;
    expect(tuesday()).toBe("2 reminders go out");
    changeWork("find", (work) => {
      const [first] = work.messages;
      if (!first) return work;
      const id = `${REMINDER}larkspur-hotels`;
      const planned = { ...first, id, status: "scheduled" as const, sendAt: "Wednesday 09:00" };
      return { ...work, messages: [...work.messages, planned] };
    });
    expect(tuesday()).toBe("1 reminder goes out");
  });
});

describe("the first message of a new customer", () => {
  const request = { text: "Remote design internship", file: "", gate: "" as const };
  it("is the first result of the list, until another one is opened", () => {
    const run = {
      ...beginRun(runs.of("job").getInitial(), request, 1),
      facts: { 0: "open to students" },
    };
    const rows = resultRows("job", run);
    expect(rows[0]).not.toBe(0);
    expect(openRow("job", run)).toBe(rows[0]);
    expect(openRow("job", { ...run, at: 0 })).toBe(0);
  });
});
