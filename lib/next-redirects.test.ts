import { createRequire } from "node:module";

import { describe, expect, it } from "vitest";

interface Redirect {
  source: string;
  destination: string;
}

const config = createRequire(import.meta.url)("../next.config.js") as {
  redirects: () => Promise<Redirect[]>;
};

async function destinationOf(source: string): Promise<string | undefined> {
  return (await config.redirects()).find((entry) => entry.source === source)?.destination;
}

describe("redirects", () => {
  it("sends the old stages board to applications", async () => {
    expect(await destinationOf("/companies/pipeline")).toBe("/applications");
  });

  it("sends the old review page to messages", async () => {
    expect(await destinationOf("/messages/review")).toBe("/messages");
  });

  it("keeps the company id when tailoring moves to the resume page", async () => {
    expect(await destinationOf("/companies/:id/tailor")).toBe("/resume?company=:id");
  });
});
