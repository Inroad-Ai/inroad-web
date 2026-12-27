import { describe, expect, it } from "vitest";

import type { MeetPerson } from "@/lib/api-client/meet-people";

import { connectedFinders, emailRule, finderIn, reachOf, usableEmail } from "./email-rule";

const person = (extra: Partial<MeetPerson> = {}): MeetPerson => ({
  id: "p1",
  name: "Ines Calder",
  stage: "new",
  is_new: false,
  has_draft: false,
  conversation: "none",
  ...extra,
});

const APRIL = "2026-04-01T09:00:00Z";
const MAY = "2026-05-01T09:00:00Z";
const JUNE = "2026-06-01T09:00:00Z";
const apollo = { id: "apollo", since: APRIL };
const hunter = { id: "hunter", since: APRIL };

describe("usableEmail", () => {
  it("treats a bounced address as none", () => {
    expect(usableEmail(person({ email: "i@example.com", email_status: "bounced" }))).toBeNull();
    expect(usableEmail(person({ email: "i@example.com", outcome: "bounced" }))).toBeNull();
    expect(usableEmail(person({ email: "i@example.com", email_status: "verified" }))).toBe(
      "i@example.com",
    );
  });
});

describe("emailRule", () => {
  it("names both products when nothing is connected", () => {
    const rule = emailRule(person(), []);
    expect(rule.kind).toBe("nothing_connected");
    expect(rule).toHaveProperty(
      "text",
      "We found no public email for Ines. Connect Apollo or Hunter and we can look there too. They do not have everyone.",
    );
  });

  it("offers a lookup in the connected finder without promising a result", () => {
    expect(emailRule(person(), [hunter])).toEqual({
      kind: "not_looked",
      text: "We can look in Hunter. It may not have Ines.",
    });
  });

  it("says plainly that the finder had nothing", () => {
    expect(emailRule(person({ email_checked_at: MAY }), [hunter])).toEqual({
      kind: "nothing_found",
      text: "Hunter has no email for Ines.",
    });
    expect(emailRule(person({ email_checked_at: MAY }), [apollo, hunter])).toHaveProperty(
      "text",
      "Apollo and Hunter have no email for Ines.",
    );
  });

  it("offers a lookup again when a finder was connected after the last one", () => {
    const later = { id: "apollo", since: JUNE };
    expect(emailRule(person({ email_checked_at: MAY }), [later, hunter]).kind).toBe("not_looked");
  });

  it("offers a lookup for an address that bounced", () => {
    const bounced = person({
      email: "i@example.com",
      email_status: "bounced",
      email_checked_at: MAY,
    });
    expect(emailRule(bounced, [hunter]).kind).toBe("not_looked");
  });

  it("does not say no email was found for one that bounced", () => {
    const rule = emailRule(person({ email: "i@example.com", email_status: "bounced" }), []);
    expect(rule.kind === "nothing_connected" && rule.text).toContain("did not work. Connect");
  });

  it("says when the account is out of searches", () => {
    expect(emailRule(person(), [hunter], "hunter")).toEqual({
      kind: "no_credit",
      provider: "hunter",
      text: "Your Hunter account has no searches left.",
    });
  });

  it("has nothing to say while connections load, and nothing to do with an email", () => {
    expect(emailRule(person(), null).kind).toBe("loading");
    expect(emailRule(person({ email: "i@example.com" }), []).kind).toBe("has_email");
  });
});

describe("connectedFinders", () => {
  it("keeps only finders that work", () => {
    expect(
      connectedFinders([
        { provider: "gmail", status: "connected", created_at: APRIL },
        { provider: "hunter", status: "connected", created_at: APRIL },
        { provider: "apollo", status: "invalid", created_at: APRIL },
      ]),
    ).toEqual([hunter]);
  });
});

describe("finderIn", () => {
  it("reads which account has no searches left", () => {
    expect(finderIn("Your Hunter account has no searches left.")).toBe("hunter");
    expect(finderIn("Something else")).toBeNull();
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
