import { describe, expect, it } from "vitest";

import type { FounderContact, FounderRun } from "@/lib/api-client/client";
import type { FounderCallSummary } from "@/lib/founder/calls-api";
import type { Company, PipelineStage } from "@/lib/types";

import {
  ageLabel,
  boardOf,
  cardAction,
  cardLine,
  contactColumn,
  dealsFrom,
  headline,
  hostKey,
  movePlan,
  moveTargets,
  needsConfirm,
  stageColumn,
} from "./deals";

const NOW = Date.parse("2026-01-20T12:00:00Z");

const company = (id: string, stage: PipelineStage, extra: Partial<Company> = {}): Company =>
  ({
    id,
    domain: `${id}.example`,
    homepage_title: null,
    stage,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...extra,
  }) as Company;

const contact = (
  person: string,
  status: FounderContact["status"],
  url: string | null = null,
  extra: Partial<FounderContact> = {},
): FounderContact =>
  ({
    person_id: person,
    status,
    customer: { name: person, url, why: "Hiring support staff" },
    ...extra,
  }) as FounderContact;

describe("stage and message mapping", () => {
  it("maps company stages to columns", () => {
    expect(
      (["researched", "contacted", "responded", "interviewing", "closed", "rejected"] as const).map(
        stageColumn,
      ),
    ).toEqual([null, "sent", "answered", "call_booked", "customer", "lost"]);
  });

  it("maps message statuses to columns", () => {
    expect(
      (["none", "draft", "scheduled", "sent", "contacted", "replied"] as const).map(contactColumn),
    ).toEqual([null, "written", "written", "sent", "sent", "answered"]);
  });

  it("reads the host of an address", () => {
    expect(hostKey("https://www.Acme.example/about")).toBe("acme.example");
    expect(hostKey("acme.example")).toBe("acme.example");
    expect(hostKey(null)).toBeNull();
    expect(hostKey("not a url")).toBeNull();
  });
});

describe("dealsFrom", () => {
  it("leaves out researched companies with no message", () => {
    expect(dealsFrom([company("a", "researched")], [])).toEqual([]);
    expect(dealsFrom([], [contact("p", "none")])).toEqual([]);
  });

  it("joins a company and its contact into one card, at the further stage", () => {
    const cards = dealsFrom(
      [company("a", "researched")],
      [contact("p1", "draft", "https://a.example"), contact("p2", "replied", "www.a.example")],
    );
    expect(cards).toHaveLength(1);
    expect(cards[0]).toMatchObject({ companyId: "a", personId: "p2", column: "answered" });
  });

  it("keeps a later company stage and a rejection over the message", () => {
    const sent = contact("p", "replied", "a.example");
    expect(dealsFrom([company("a", "closed")], [sent])[0].column).toBe("customer");
    expect(dealsFrom([company("a", "rejected")], [sent])[0].column).toBe("lost");
  });

  it("gives a customer with no company a card of their own", () => {
    const cards = dealsFrom([], [contact("p", "sent")]);
    expect(cards[0]).toMatchObject({ companyId: null, personId: "p", column: "sent" });
    expect(boardOf(cards).sent).toHaveLength(1);
  });
});

const call = (person: string, extra: Partial<FounderCallSummary> = {}): FounderCallSummary => ({
  person_id: person,
  starts_at: null,
  meeting_status: null,
  result: null,
  ...extra,
});

const BOOKED = { starts_at: "2026-01-25T15:00:00Z", meeting_status: "planned" as const };

describe("calls and answers", () => {
  it("puts a booked call, a yes and a no on the board, with or without a company", () => {
    const column = (extra: Partial<FounderCallSummary>) =>
      dealsFrom([], [contact("p", "none")], [call("p", extra)])[0].column;
    expect(column(BOOKED)).toBe("call_booked");
    expect(column({ result: "won" })).toBe("customer");
    expect(column({ ...BOOKED, result: "no" })).toBe("lost");
    const [joined] = dealsFrom(
      [company("a", "contacted")],
      [contact("p", "replied", "a.example"), contact("q", "sent", "a.example")],
      [call("q", { result: "won" })],
    );
    expect(joined).toMatchObject({ personId: "q", column: "customer" });
  });

  it("finds a call kept under the company id", () => {
    const [card] = dealsFrom([company("a", "contacted")], [], [call("a", BOOKED)]);
    expect(card.column).toBe("call_booked");
  });
});

describe("moves", () => {
  it("moves a company nobody was written to through the company stage", () => {
    const [card] = dealsFrom([company("a", "responded")], []);
    expect(movePlan(card, "call_booked")).toMatchObject({
      company: { id: "a", stage: "interviewing" },
      person: null,
      result: null,
      book: null,
    });
    expect(movePlan(card, "lost")?.company?.stage).toBe("rejected");
    expect(movePlan(card, "written")).toBeNull();
    expect(movePlan(card, "answered")).toBeNull();
  });

  it("marks the person contacted when a draft was sent by hand", () => {
    const [card] = dealsFrom([company("a", "researched")], [contact("p", "draft", "a.example")]);
    expect(needsConfirm(card, "sent")).toBe(true);
    expect(needsConfirm(card, "lost")).toBe(false);
    expect(movePlan(card, "sent")).toMatchObject({
      company: { id: "a", stage: "contacted" },
      person: { id: "p", stage: "contacted" },
    });
    expect(movePlan(card, "lost")?.person).toBeNull();
  });

  it("does not move a card back behind a reply or a booked call", () => {
    const [replied] = dealsFrom([company("a", "closed")], [contact("p", "replied", "a.example")]);
    expect(moveTargets(replied)).toEqual(["answered", "call_booked", "lost"]);
    const [booked] = dealsFrom([], [contact("p", "replied")], [call("p", BOOKED)]);
    expect(moveTargets(booked)).toEqual(["customer", "lost"]);
  });

  it("records a yes or a no for a customer with no company", () => {
    const [card] = dealsFrom([], [contact("p", "sent")]);
    expect(movePlan(card, "customer")).toMatchObject({
      result: { id: "p", result: "won" },
      company: null,
    });
    expect(movePlan(card, "lost")?.result).toEqual({ id: "p", result: "no" });
    expect(movePlan(card, "answered")?.person).toEqual({ id: "p", stage: "replied" });
    expect(movePlan(card, "call_booked")?.book).toBe("/companies/p/prep");
  });

  it("takes the answer back before moving a settled card", () => {
    const [card] = dealsFrom(
      [company("a", "rejected")],
      [contact("p", "sent", "a.example")],
      [call("p", { result: "no" })],
    );
    expect(movePlan(card, "answered")).toMatchObject({
      undo: "p",
      company: { id: "a", stage: "responded" },
    });
    expect(movePlan(card, "call_booked")).toMatchObject({
      undo: "p",
      company: { id: "a", stage: "interviewing" },
      book: "/companies/p/prep",
    });
    expect(movePlan(card, "customer")).toMatchObject({ undo: null, company: null });
  });

  it("does not move a scheduled message", () => {
    const [card] = dealsFrom([], [contact("p", "scheduled")]);
    expect(moveTargets(card)).toEqual([]);
  });
});

describe("card text", () => {
  it("says how long a sent message has waited and offers a reminder", () => {
    const [card] = dealsFrom([], [contact("p", "sent", null, { sent_at: "2026-01-11T12:00:00Z" })]);
    expect(cardLine(card, NOW)).toBe("No answer for 9 days");
    expect(ageLabel(card, NOW)).toBe("9 days");
    expect(cardAction(card, NOW)).toMatchObject({ label: "Write a reminder" });
  });

  it("links a booked call to prep, and a past one to what happened", () => {
    const at = (starts_at: string) =>
      dealsFrom([], [contact("p", "replied")], [call("p", { starts_at })])[0];
    expect(cardAction(at("2026-01-25T15:00:00Z"), NOW)).toMatchObject({
      label: "Prepare the call",
      href: "/companies/p/prep",
    });
    expect(cardAction(at("2026-01-19T15:00:00Z"), NOW)).toMatchObject({
      label: "After the call",
      href: "/companies/p/done",
    });
  });

  it("sends a reply straight to the answer page", () => {
    const [card] = dealsFrom([], [contact("p", "replied")]);
    expect(cardAction(card, NOW)?.href).toBe("/messages/p/reply");
  });

  it("opens a card on the founder's customer page, never the company route", () => {
    const run = {
      run_id: "r1",
      status: "completed",
      customers: [{ rank: 3, name: "A", kind: "company", url: "https://a.example/" }],
    } as unknown as FounderRun;
    const [listed] = dealsFrom([company("a", "contacted")], [], [], run);
    expect(listed.href).toBe("/companies/customers/3?run=r1&company=a.example");
    const [written] = dealsFrom([company("b", "contacted")], [contact("p", "sent", "b.example")]);
    expect(written.href).toBe("/contacts/p");
    const [unknown] = dealsFrom([company("c", "contacted")], [], [], run);
    expect(unknown.href).toBe("/companies");
  });

  it("names who needs the founder", () => {
    const answered = dealsFrom([], [contact("Acme", "replied"), contact("Bolt", "replied")]);
    expect(headline(boardOf(answered))).toBe("Acme and Bolt need you today");
    expect(headline(boardOf(dealsFrom([], [contact("p", "draft")])))).toBe(
      "1 email waits for your yes",
    );
    expect(headline(boardOf([]))).toBe("Nothing needs you today");
  });
});
