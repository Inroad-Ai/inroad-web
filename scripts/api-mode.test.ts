import { createRequire } from "node:module";

import { describe, expect, it } from "vitest";

const { resolveApiMode } = createRequire(import.meta.url)("./api-mode.js") as {
  resolveApiMode: (raw: string | undefined, vercelEnv: string | undefined) => string;
};

describe("resolveApiMode", () => {
  it("defaults to live", () => {
    expect(resolveApiMode(undefined, undefined)).toBe("live");
    expect(resolveApiMode("  ", "production")).toBe("live");
  });

  it("allows mock outside production", () => {
    expect(resolveApiMode("mock", "preview")).toBe("mock");
    expect(resolveApiMode("mock", undefined)).toBe("mock");
  });

  it("fails the build for mock in production", () => {
    expect(() => resolveApiMode("mock", "production")).toThrow(/production/);
  });

  it("rejects an unknown mode", () => {
    expect(() => resolveApiMode("demo", undefined)).toThrow(/live/);
  });
});
