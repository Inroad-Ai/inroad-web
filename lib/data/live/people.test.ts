import { describe, expect, it } from "vitest";

import type { Person as ApiPerson } from "@/lib/types";

import { personFromRow } from "./people";

const row = (over: Partial<ApiPerson>): ApiPerson =>
  ({
    id: "p1",
    name: "Ada Lovelace",
    company_id: "c1",
    role_category: "founder",
    email: "ada@example.com",
    ...over,
  }) as ApiPerson;

describe("personFromRow email", () => {
  it("keeps the real status instead of softening it", () => {
    expect(personFromRow(row({ email_status: "accept_all" })).email?.status).toBe("accept_all");
    expect(personFromRow(row({ email_status: "guessed" })).email?.status).toBe("guessed");
  });

  it("does not credit a provider that was not recorded", () => {
    const email = personFromRow(row({ email_status: "guessed", email_provider: null })).email;
    expect(email?.provider).toBeNull();
  });

  it("keeps a never-checked address as never checked", () => {
    const email = personFromRow(row({ email_status: "unknown", email_checked_at: null })).email;
    expect(email?.checkedAt).toBeNull();
  });

  it("reads a missing status as unknown", () => {
    expect(personFromRow(row({ email_status: null })).email?.status).toBe("unknown");
  });

  it("drops a bounced address", () => {
    expect(personFromRow(row({ email_status: "bounced" })).email).toBeUndefined();
  });
});
