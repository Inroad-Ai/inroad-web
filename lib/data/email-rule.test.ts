import { describe, expect, it } from "vitest";

import type { MeetPerson } from "@/lib/api-client/meet-people";

import { connectedFinders, emailRule, outOfCredit, reachOf, usableEmail } from "./email-rule";

const person = (extra: Partial<MeetPerson> = {}): MeetPerson => ({
  id: "p1",
  name: "Ines Calder",
  stage: "new",
  is_new: false,
  ...extra,
});

describe("usableEmail", () => {
  it("treats a bounced address as none", () => {
    expect(usableEmail(person({ email: "i@example.com", email_status: "bounced" }))).toBeNull();
    expect(usableEmail(person({ email: "i@example.com", email_status: "verified" }))).toBe(
      "i@example.com",
    );
  });
});

describe("emailRule", () => {
  it("names both products when nothing is connected", () => {
    const rule = emailRule(person(), [], undefined);
    expect(rule.kind).toBe("nothing_connected");
    expect(rule).toHaveProperty(
      "text",
      "We found no public email for Ines. Connect Apollo or Hunter and we can look there too. They do not have everyone.",
    );
  });

  it("offers a lookup in the connected finder without promising a result", () => {
    expect(emailRule(person(), ["hunter"], undefined)).toEqual({
      kind: "not_looked",
      text: "We can look in Hunter. It may not have Ines.",
    });
  });

  it("says plainly that the finder had nothing", () => {
    expect(emailRule(person(), ["hunter"], { result: "nothing" })).toEqual({
      kind: "nothing_found",
      text: "Hunter has no email for Ines.",
    });
    expect(emailRule(person(), ["apollo", "hunter"], { result: "nothing" })).toHaveProperty(
      "text",
      "Apollo and Hunter have no email for Ines.",
    );
  });

  it("says when the account is out of searches", () => {
    expect(emailRule(person(), ["hunter"], { result: "no_credit", provider: "hunter" })).toEqual({
      kind: "no_credit",
      provider: "hunter",
      text: "Your Hunter account has no searches left.",
    });
  });

  it("has nothing to say while connections load, and nothing to do with an email", () => {
    expect(emailRule(person(), null, undefined).kind).toBe("loading");
    expect(emailRule(person({ email: "i@example.com" }), [], undefined).kind).toBe("has_email");
  });
});

describe("connectedFinders", () => {
  it("keeps only finders that work", () => {
    expect(
      connectedFinders([
        { provider: "gmail", status: "connected" },
        { provider: "hunter", status: "connected" },
        { provider: "apollo", status: "invalid" },
      ]),
    ).toEqual(["hunter"]);
  });
});

describe("outOfCredit", () => {
  it("reads the rejected status the API reports", () => {
    expect(outOfCredit("Hunter rejected this request (429) - usually a missing scope")).toBe(
      "hunter",
    );
    expect(outOfCredit("Hunter rejected this request (401) - x")).toBeNull();
  });
});

describe("reachOf", () => {
  it("prefers email, then the contact page, then LinkedIn", () => {
    expect(reachOf(person({ email: "i@example.com" })).label).toBe("Email");
    expect(
      reachOf(
        person({
          contact_url: "https://x.example/contact",
          links: { linkedin: "https://l.example" },
        }),
      ).label,
    ).toBe("Contact form");
    expect(reachOf(person({ links: { linkedin: "https://l.example" } })).label).toBe("LinkedIn");
    expect(reachOf(person()).label).toBe("Not found");
  });
});
