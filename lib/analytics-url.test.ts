import { describe, expect, it } from "vitest";

import { pageAddress } from "./analytics-url";

describe("pageAddress", () => {
  it("drops the one-time codes of recovery and sign-in links", () => {
    expect(pageAddress("https://introlee.com/reset-password?token=secret")).toBe(
      "https://introlee.com/reset-password",
    );
    expect(pageAddress("https://introlee.com/auth/callback?code=secret&state=x")).toBe(
      "https://introlee.com/auth/callback",
    );
    expect(pageAddress("https://introlee.com/verify-email#token=secret?x")).toBe(
      "https://introlee.com/verify-email",
    );
  });

  it("keeps an address that has neither", () => {
    expect(pageAddress("https://introlee.com/companies")).toBe("https://introlee.com/companies");
  });
});
