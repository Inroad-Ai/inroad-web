import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { checkedLabel, describeEmailStatus, emailTrust, providerLabel } from "./email-trust";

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
    ["guessed", "Guessed", "neutral"],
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

describe("describeEmailStatus", () => {
  it.each([
    ["published", "Published", "positive", true],
    ["verified", "Verified", "positive", true],
    ["accept_all", "Accept-all", "caution", false],
    ["unverified", "Unverified", "risk", false],
    ["guessed", "Guessed", "risk", false],
    ["unknown", "Not checked", "risk", false],
    ["bounced", "Bounced", "danger", false],
  ] as const)("maps %s", (status, label, level, canSendOneClick) => {
    expect(describeEmailStatus(status)).toMatchObject({ label, level, canSendOneClick });
  });

  it("explains accept-all and guessed in plain English", () => {
    expect(describeEmailStatus("accept_all").hint).toContain("cannot confirm this inbox exists");
    expect(describeEmailStatus("guessed").hint).toContain("may bounce");
  });

  it.each([null, undefined, "", "invalid", "deliverable", "toString", "__proto__"])(
    "treats %s as not checked, never as trusted",
    (status) => {
      const view = describeEmailStatus(status);
      expect(view.level).toBe("risk");
      expect(view.canSendOneClick).toBe(false);
      expect(view.label).toBe("Not checked");
    },
  );
});

describe("providerLabel", () => {
  it("names known providers", () => {
    expect(providerLabel("hunter")).toBe("Hunter");
    expect(providerLabel("Apollo")).toBe("Apollo");
  });
  it("never credits a provider that is not known", () => {
    expect(providerLabel(null)).toBe("Source not recorded");
    expect(providerLabel(undefined)).toBe("Source not recorded");
    expect(providerLabel("  ")).toBe("Source not recorded");
  });
  it("shows an unlisted provider as recorded", () => {
    expect(providerLabel("snov")).toBe("snov");
  });
});

describe("checkedLabel", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-30T12:00:00Z"));
  });
  afterEach(() => vi.useRealTimers());

  it("says not checked when it never was", () => {
    expect(checkedLabel(null)).toBe("Not checked");
    expect(checkedLabel(undefined)).toBe("Not checked");
    expect(checkedLabel("not a date")).toBe("Not checked");
  });
  it("says when it was checked", () => {
    expect(checkedLabel("2026-11-30T08:00:00Z")).toBe("Checked today");
    expect(checkedLabel("2026-11-27T12:00:00Z")).toBe("Checked 3 days ago");
  });
});
