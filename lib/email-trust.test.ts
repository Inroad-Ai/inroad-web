import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { emailTrust } from "./email-trust";

const base = {
  email: "ada@example.com",
  email_status: null,
  email_confidence: null,
  email_provider: null,
  email_checked_at: null,
};

describe("emailTrust", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-30T12:00:00Z"));
  });
  afterEach(() => vi.useRealTimers());

  it("is null without an email", () => {
    expect(emailTrust({ ...base, email: null, email_status: "verified" })).toBeNull();
  });

  it("treats a row without a status as not checked", () => {
    const { email_status: _status, ...legacy } = base;
    expect(emailTrust(legacy)).toMatchObject({ label: "Not checked", tone: "neutral" });
  });

  it.each([
    ["published", "Published", "success"],
    ["verified", "Verified", "success"],
    ["accept_all", "Accept-all", "warning"],
    ["unverified", "Unverified", "neutral"],
    ["guessed", "Guessed", "warning"],
    ["bounced", "Bounced", "rose"],
    ["unknown", "Not checked", "neutral"],
  ] as const)("labels %s", (status, label, tone) => {
    expect(emailTrust({ ...base, email_status: status })).toMatchObject({ label, tone });
  });

  it("joins provider, confidence and check date", () => {
    const trust = emailTrust({
      ...base,
      email_status: "verified",
      email_provider: "hunter",
      email_confidence: 91.6,
      email_checked_at: "2026-11-27T12:00:00Z",
    });
    expect(trust?.detail).toBe("Hunter · 92% confidence · checked 3 days ago");
  });

  it("has no detail when nothing is known", () => {
    expect(emailTrust({ ...base, email_status: "guessed" })?.detail).toBeNull();
  });
});
