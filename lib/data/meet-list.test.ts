import { describe, expect, it } from "vitest";

import type { MeetPerson } from "@/lib/api-client/meet-people";

import {
  blockingFilters,
  filtersFromQuery,
  industriesIn,
  listSummary,
  mainAction,
  queryWithFilters,
  quotesOf,
  reasonOf,
  reasonsIn,
  rowAction,
  withReasonFirst,
} from "./meet-list";
import { NO_FILTERS, filterPeople, statusCounts } from "./meet-people-view";

const person = (patch: Record<string, unknown> = {}) =>
  ({
    id: "p1",
    name: "Ada Example",
    sources: [],
    conversation: "none",
    stage: "new",
    ...patch,
  }) as unknown as MeetPerson;

const emailed = { email: "ada@example.com", email_status: "verified" };

describe("tabs", () => {
  it("puts each person in one of write, waiting or talking", () => {
    const counts = statusCounts([
      person(),
      person({ conversation: "written" }),
      person({ conversation: "sent" }),
      person({ conversation: "answered" }),
      person({ conversation: "met" }),
      person({ outcome: "wrong_person" }),
    ]);
    expect(counts).toMatchObject({
      all: 5,
      to_contact: 2,
      waiting: 1,
      talking: 2,
      not_relevant: 1,
    });
  });
});

describe("reasons", () => {
  const help = person({ common_ground: [{ kind: "you_can_help", text: "x" }] });

  it("labels the first thing in common and lists only the kinds present", () => {
    expect(reasonOf(help)).toEqual({ label: "You can help", tone: "success" });
    expect(reasonOf(person())).toBeNull();
    expect(reasonsIn([help, person()])).toEqual([{ id: "you_can_help", label: "You can help" }]);
  });
});

describe("someone who shares more than one thing", () => {
  const both = person({
    common_ground: [
      { kind: "same_place", text: "Both in Lahore" },
      { kind: "you_can_help", text: "You can help with tests" },
    ],
  });

  it("is found by every reason, not only the first", () => {
    const by = (reason: string) => filterPeople([both], { ...NO_FILTERS, reason }).length;
    expect([by("same_place"), by("you_can_help"), by("same_school")]).toEqual([1, 1, 0]);
    expect(reasonsIn([both]).map((r) => r.id)).toEqual(["you_can_help", "same_place"]);
  });

  it("shows the reason that was asked for", () => {
    expect(reasonOf(withReasonFirst(both, "you_can_help"))?.label).toBe("You can help");
    expect(withReasonFirst(both, "")).toBe(both);
    expect(withReasonFirst(both, "same_school")).toBe(both);
  });
});

describe("the footer", () => {
  it("counts people, open to talk and who she can help", () => {
    const people = [
      person({ open_to_talk: { quote: "q", source_url: "u" } }),
      person({ common_ground: [{ kind: "you_can_help", text: "x" }] }),
    ];
    expect(listSummary(people)).toEqual({ total: 2, open: 1, canHelp: 1 });
  });
});

describe("filters", () => {
  it("round trips through the address and keeps other keys", () => {
    const filters = { ...NO_FILTERS, status: "waiting" as const, place: "Lahore" };
    const query = queryWithFilters("x=1", filters);
    expect(query).toBe("x=1&status=waiting&place=Lahore");
    expect(filtersFromQuery(new URLSearchParams(query))).toEqual(filters);
    expect(filtersFromQuery(new URLSearchParams("status=in_touch")).status).toBe("all");
  });

  it("says what each filter hides", () => {
    const people = [person({ place: "Lahore" })];
    const filters = { ...NO_FILTERS, place: "Karachi" };
    expect(blockingFilters(people, filters)).toEqual([
      { key: "place", label: "Only in Karachi", back: 1 },
    ]);
  });
});

describe("quotesOf", () => {
  it("shows each quote once with its page", () => {
    const quotes = quotesOf(
      person({
        sources: [
          {
            kind: "web",
            url: "https://example.com/a",
            quote: "I like drawing maps of public transport",
          },
        ],
        open_to_talk: { quote: "Write to me", source_url: "https://example.org/b" },
      }),
    );
    expect(quotes.map((q) => q.host)).toEqual(["example.com", "example.org"]);
  });
});

describe("mainAction", () => {
  it("offers no message without an email", () => {
    expect(mainAction(person())).toBeNull();
    expect(mainAction(person(emailed))?.label).toBe("Write the first message");
    expect(mainAction(person({ ...emailed, has_draft: true }))?.label).toBe("Read the message");
  });

  it("follows the conversation", () => {
    expect(mainAction(person({ conversation: "answered" }))?.label).toBe("Answer Ada");
    expect(mainAction(person({ conversation: "met" }))?.label).toBe("See what is next");
    expect(mainAction(person({ ...emailed, not_now: { since: "x" } }))?.label).toBe(
      "Open conversation",
    );
  });
});

describe("industries", () => {
  const people = [
    person({ id: "a", industry: "Finance" }),
    person({ id: "b", industry: "Climate and energy" }),
    person({ id: "c", industry: "Finance", outcome: "wrong_person" }),
    person({ id: "d", industry: null }),
  ];
  it("lists each once, by name, and filters by it", () => {
    expect(industriesIn(people)).toEqual(["Climate and energy", "Finance"]);
    const filters = { ...NO_FILTERS, industry: "Finance" };
    expect(filterPeople(people, filters).map((p) => p.id)).toEqual(["a"]);
    expect(blockingFilters(people, filters)).toEqual([
      { key: "industry", label: "Only: Finance", back: 3 },
    ]);
    expect(filtersFromQuery(new URLSearchParams(queryWithFilters("", filters)))).toEqual(filters);
  });
});

describe("rowAction", () => {
  it("goes to the email look-up when there is no address to write to", () => {
    expect(rowAction(person())).toMatchObject({
      label: "Find their email",
      href: "/messages/new?person=p1",
    });
    expect(rowAction(person(emailed))?.short).toBe("Write");
  });
  it("offers nothing for someone who is not relevant", () => {
    expect(rowAction(person({ ...emailed, outcome: "wrong_person" }))).toBeNull();
  });
});
