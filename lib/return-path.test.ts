import { describe, expect, it } from "vitest";

import { destinationAfterSignIn, safeReturnPath, signInReason } from "./return-path";

describe("safeReturnPath", () => {
  it("keeps a signed-in page, with its query", () => {
    expect(safeReturnPath("/contacts")).toBe("/contacts");
    expect(safeReturnPath("/companies/acme?tab=jobs")).toBe("/companies/acme?tab=jobs");
  });

  it("drops other sites and protocol-relative links", () => {
    expect(safeReturnPath("https://evil.example/contacts")).toBeNull();
    expect(safeReturnPath("//evil.example/contacts")).toBeNull();
    expect(safeReturnPath("/\\evil.example")).toBeNull();
    expect(safeReturnPath("javascript:alert(1)")).toBeNull();
  });

  it("drops public pages, look-alike prefixes and malformed values", () => {
    expect(safeReturnPath("/")).toBeNull();
    expect(safeReturnPath("/login")).toBeNull();
    expect(safeReturnPath("/contactsfoo")).toBeNull();
    expect(safeReturnPath("/contacts\n/x")).toBeNull();
    expect(safeReturnPath("")).toBeNull();
    expect(safeReturnPath(null)).toBeNull();
    expect(safeReturnPath(["/contacts"])).toBeNull();
    expect(safeReturnPath(`/contacts?${"a".repeat(400)}`)).toBeNull();
  });
});

describe("signInReason", () => {
  it("names the people pages", () => {
    expect(signInReason("/contacts")).toBe("Sign in to see your people.");
    expect(signInReason("/contacts/abc")).toBe("Sign in to see your people.");
  });

  it("falls back to a plain sentence for other pages, and nothing without a page", () => {
    expect(signInReason("/settings")).toBe("Sign in to continue.");
    expect(signInReason(null)).toBeNull();
  });
});

describe("destinationAfterSignIn", () => {
  it("returns to the page when setup is done", () => {
    expect(destinationAfterSignIn("/overview", "/contacts")).toBe("/contacts");
  });

  it("sends someone without a profile to setup first", () => {
    expect(destinationAfterSignIn("/onboarding", "/contacts")).toBe("/onboarding");
  });

  it("uses the usual landing page with no return path", () => {
    expect(destinationAfterSignIn("/overview", null)).toBe("/overview");
  });
});
