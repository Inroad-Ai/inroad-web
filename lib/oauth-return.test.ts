import { describe, expect, it } from "vitest";

import { readOAuthReturn } from "./oauth-return";

const read = (query: string) => readOAuthReturn(new URLSearchParams(query));

describe("readOAuthReturn", () => {
  it("finishes a connect the provider approved", () => {
    expect(read("provider=gmail&connect_code=abc&connect_state=s.t.u")).toEqual({
      kind: "finish",
      provider: "gmail",
      code: "abc",
      state: "s.t.u",
    });
  });

  it("reports a connect the provider refused", () => {
    expect(read("provider=apollo&connect_error=access_denied")).toEqual({
      kind: "failed",
      provider: "apollo",
    });
  });

  it.each([
    "",
    "tab=ai",
    "connect_code=abc&connect_state=s",
    "provider=gmail&connect_code=abc",
    "provider=hunter&connect_code=abc&connect_state=s",
    "connected=gmail",
  ])("ignores %s", (query) => {
    expect(read(query)).toBeNull();
  });
});
