import { describe, expect, it } from "vitest";

import { filtersFromQuery } from "./meet-list";
import { nextSendTime, reportActionHref, sendTimeText, toLocalInput } from "./meet-report-actions";

const filtersOf = (href: string | null) =>
  filtersFromQuery(new URL(href ?? "", "https://inroad.example").searchParams);

describe("reportActionHref", () => {
  it("opens the people still to write to that the user can help", () => {
    expect(filtersOf(reportActionHref({ kind: "offer_help" }))).toMatchObject({
      status: "to_contact",
      reason: "you_can_help",
    });
  });

  it("opens the people the user left out", () => {
    expect(filtersOf(reportActionHref({ kind: "review_dismissed" })).status).toBe("not_relevant");
  });

  it("opens messages with the day, and nothing when the day is missing", () => {
    expect(reportActionHref({ kind: "send_day", day: "tuesday" })).toBe("/messages?day=tuesday");
    expect(reportActionHref({ kind: "send_day" })).toBeNull();
  });

  it("has no page for a kind it does not know", () => {
    expect(reportActionHref({ kind: "ask_intro" as never })).toBeNull();
  });
});

describe("nextSendTime", () => {
  // 2026-12-29 is a Tuesday.
  const at = (day: number, hour: number, minute = 0) => new Date(2026, 11, day, hour, minute);
  const next = (day: string | null, now: Date) => {
    const time = nextSendTime(day, now);
    return time ? toLocalInput(time) : null;
  };

  it("is later today when it is that day and still early", () => {
    expect(next("tuesday", at(29, 8, 59))).toBe("2026-12-29T09:00");
  });

  it("is next week once that time has passed", () => {
    expect(next("tuesday", at(29, 9))).toBe("2027-01-05T09:00");
    expect(next("tuesday", at(29, 23))).toBe("2027-01-05T09:00");
  });

  it("crosses the end of the week and the year", () => {
    expect(next("monday", at(29, 12))).toBe("2027-01-04T09:00");
    expect(next("sunday", at(29, 12))).toBe("2027-01-03T09:00");
  });

  it("ignores an address that names no day", () => {
    expect(next(null, at(29, 8))).toBeNull();
    expect(next("", at(29, 8))).toBeNull();
    expect(next("someday", at(29, 8))).toBeNull();
  });
});

describe("sendTimeText", () => {
  it("says the day, date and time", () => {
    expect(sendTimeText("2027-01-05T09:00")).toBe("Tuesday 5 January, 09:00");
  });
});
