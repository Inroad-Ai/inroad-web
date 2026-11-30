import { describe, expect, it } from "vitest";

import { ApiError } from "@/lib/api-client/client";

import { enrichErrorMessage, enrichResultMessage } from "./enrich";

const none = { email: null, linkedin_url: null };

describe("enrichResultMessage", () => {
  it("reports a new email with its provider", () => {
    expect(enrichResultMessage(none, { ...none, email: "a@b.co" }, "Hunter.io").text).toBe(
      "Found an email via Hunter.io.",
    );
  });

  it("says no email found when nothing came back", () => {
    expect(enrichResultMessage(none, none, null).text).toBe("No email found for this person.");
  });

  it("does not let a LinkedIn profile hide a missing email", () => {
    const text = enrichResultMessage(none, { ...none, linkedin_url: "https://l.in/x" }, null).text;
    expect(text).toContain("no email found");
  });

  it("keeps the old wording when they already had an email", () => {
    const had = { email: "a@b.co", linkedin_url: null };
    expect(enrichResultMessage(had, had, null).text).toContain("anything new");
  });
});

describe("enrichErrorMessage", () => {
  it("explains the monthly cap", () => {
    expect(enrichErrorMessage(new ApiError("Too many", 429, "enrichment_cap_reached"))).toContain(
      "Monthly lookup limit reached",
    );
  });

  it("points to Integrations when no connector exists", () => {
    expect(
      enrichErrorMessage(new ApiError("x", 400, "no_enrichment_provider_connected")),
    ).toContain("Integrations");
  });

  it("passes other messages through", () => {
    expect(enrichErrorMessage(new Error("boom"))).toBe("boom");
  });
});
