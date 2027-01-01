import { describe, expect, it } from "vitest";

import type { FounderCustomer } from "@/lib/api-client/client";

import { wayIn } from "./ways-in";

const customer = (change: object = {}) =>
  ({
    contact: { route: "none", people_found: true },
    phone: null,
    ...change,
  }) as unknown as FounderCustomer;
const linkedin = { links: [{ kind: "linkedin" as const, url: "https://linkedin.com/in/x" }] };

describe("wayIn", () => {
  it("prefers the person's own LinkedIn", () => {
    expect(wayIn(linkedin, customer({ phone: "+44 20 7946 0000" }), false)).toEqual({
      label: "Message on LinkedIn",
      href: "https://linkedin.com/in/x",
    });
  });

  it("then the contact page, then the phone", () => {
    const page = {
      route: "contact_page",
      link: "https://acme.example/contact",
      people_found: true,
    };
    expect(wayIn({ links: [] }, customer({ contact: page }), false)?.href).toBe(page.link);
    expect(wayIn({}, customer({ phone: "+44 20 7946 0000" }), false)).toEqual({
      label: "Call +44 20 7946 0000",
      href: "tel:+442079460000",
    });
  });

  it("offers to connect a finder only when none is connected", () => {
    expect(wayIn({}, customer(), false)?.href).toBe("/integrations");
    expect(wayIn({}, customer(), true)).toBeNull();
    expect(wayIn({}, customer(), null)).toBeNull();
  });

  it("ignores a link that is not a web address", () => {
    const bad = { links: [{ kind: "linkedin" as const, url: "javascript:alert(1)" }] };
    expect(wayIn(bad, customer(), true)).toBeNull();
  });
});
