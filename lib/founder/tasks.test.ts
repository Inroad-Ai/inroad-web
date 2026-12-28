import { describe, expect, it } from "vitest";

import type { FounderContact } from "@/lib/api-client/client";

import { doneLately, headline, tasksFrom, weekCounts, type Reminder } from "./tasks";

const NOW = new Date(2027, 0, 4, 12);
const at = (day: number, hour = 9) => new Date(2027, 0, day, hour).toISOString();

const contact = (id: string, status: FounderContact["status"], sent_at: string | null = null) =>
  ({
    person_id: id,
    name: id,
    status,
    sent_at,
    customer: { name: `${id} Ltd` },
  }) as unknown as FounderContact;

const reminder = (id: string, day: number, done: string | null = null): Reminder => ({
  id,
  person_id: null,
  customer_key: null,
  company: null,
  note: `note ${id}`,
  due_at: at(day),
  done_at: done,
});

describe("tasksFrom", () => {
  const tasks = tasksFrom(
    [contact("priya", "replied"), contact("elena", "draft"), contact("ada", "replied")],
    [{ person_id: "ada", starts_at: at(6), meeting_status: "planned", result: null }],
    [reminder("later", 8), reminder("due", 3), reminder("done", 2, at(3))],
    NOW,
  );

  it("lists today first, then later by date", () => {
    expect(tasks.map((task) => task.key)).toEqual([
      "answer-priya",
      "reminder-due",
      "email-elena",
      "call-ada",
      "reminder-later",
    ]);
    expect(tasks.filter((task) => task.today)).toHaveLength(3);
  });

  it("asks how a past call went", () => {
    const [task] = tasksFrom(
      [contact("ada", "replied")],
      [{ person_id: "ada", starts_at: at(1), meeting_status: "planned", result: null }],
      [],
      NOW,
    );
    expect(task.kind).toBe("outcome");
  });

  it("says how much is left for today", () => {
    expect(headline(tasks)).toBe("Three things today, about 10 minutes");
    expect(headline([])).toBe("Nothing to do today");
  });

  it("counts the week and what was done", () => {
    expect(weekCounts(tasks, [at(5)], NOW).map((day) => day.count)).toEqual([3, 1, 1, 0, 1]);
    expect(
      doneLately([contact("hugo", "sent", at(3))], [reminder("x", 2, at(2))], NOW).map(
        (item) => item.key,
      ),
    ).toEqual(["sent-hugo", "done-x"]);
  });
});
