import { describe, expect, it } from "vitest";

import {
  askSentenceText,
  cameOfIt,
  contactName,
  kindLine,
  customerLine,
  teamText,
  thankYouText,
  timelineSteps,
} from "./calls";

const person = { name: "Nora Lind", named_buyer: true, company: "Saltbox Retail" };

describe("timelineSteps", () => {
  it("names each step and writes its day", () => {
    const steps = timelineSteps({
      timeline: [
        { key: "found", at: "2026-12-22T09:00:00Z", detail: "Refund questions doubled" },
        { key: "won", at: "2027-01-01T09:00:00Z", detail: null },
      ],
    });
    expect(steps).toEqual([
      { key: "found", date: "22 Dec", label: "Found", detail: "Refund questions doubled" },
      { key: "won", date: "1 Jan", label: "Said yes", detail: "" },
    ]);
  });
});

describe("customerLine", () => {
  it("counts the customer", () => {
    expect(customerLine(1)).toBe("Your first customer.");
    expect(customerLine(12)).toBe("Customer number 12.");
    expect(customerLine(null)).toBe("");
  });
});

describe("cameOfIt", () => {
  it("leaves out what we do not have", () => {
    expect(cameOfIt({ days_to_yes: null, messages_sent: 0, deal: null })).toEqual([]);
    expect(
      cameOfIt({
        days_to_yes: 1,
        messages_sent: 2,
        deal: { result: "won", agreed: "$98 a month", decided_at: "2027-01-01T00:00:00Z" },
      }).map((fact) => fact.value),
    ).toEqual(["1 day", "2 emails", "$98 a month"]);
  });
});

describe("messages", () => {
  it("greets a named person by first name and nobody by the company name", () => {
    expect(contactName(person)).toBe("Nora");
    expect(thankYouText(person)).toContain("Hi Nora,");
    expect(thankYouText({ ...person, named_buyer: false })).toContain("Hi,\n");
    expect(askSentenceText({ ...person, product_name: "LabSprint" })).toContain("LabSprint");
  });

  it("tells the team only what happened", () => {
    expect(teamText({ company: "Saltbox Retail", days_to_yes: 10, deal: null })).toBe(
      "Saltbox Retail said yes. 10 days after we found them.",
    );
  });
});

describe("kindLine", () => {
  const kind = { kind: "Shops", written: 5, answered: 2, said_yes: 1 };

  it("leaves the days out until someone answered", () => {
    expect(kindLine({ ...kind, days_to_answer: null })).toBe("2 of 5 answered, 1 said yes.");
    expect(kindLine({ ...kind, days_to_answer: 4 })).toBe(
      "2 of 5 answered, 1 said yes, about 4 days to answer.",
    );
  });
});
