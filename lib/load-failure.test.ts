import { describe, expect, it } from "vitest";

import { SESSION_EXPIRED } from "@/lib/auth-native/browser";

import { isSessionEnded } from "./load-failure";

describe("isSessionEnded", () => {
  it("recognises the shared session message and each screen's own wording", () => {
    expect(isSessionEnded(SESSION_EXPIRED)).toBe(true);
    expect(isSessionEnded("Your session expired. Sign in again to see this company.")).toBe(true);
    expect(isSessionEnded("Your session expired. Sign in again to see your companies.")).toBe(true);
  });

  it("does not treat other failures as a signed-out user", () => {
    expect(isSessionEnded("Could not load companies.")).toBe(false);
    expect(isSessionEnded("Request failed with status 500")).toBe(false);
    expect(isSessionEnded("")).toBe(false);
  });
});
