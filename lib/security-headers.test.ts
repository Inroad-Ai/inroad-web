import { createRequire } from "node:module";

import { describe, expect, it } from "vitest";

interface HeaderRule {
  source: string;
  headers: { key: string; value: string }[];
}

const config = createRequire(import.meta.url)("../next.config.js") as {
  headers: () => Promise<HeaderRule[]>;
};

describe("security headers", () => {
  it("sends each one on every path", async () => {
    const [rule] = await config.headers();
    expect(rule.source).toBe("/:path*");
    expect(Object.fromEntries(rule.headers.map(({ key, value }) => [key, value]))).toEqual({
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Content-Security-Policy": "frame-ancestors 'none'",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    });
  });
});
