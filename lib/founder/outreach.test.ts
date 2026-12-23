import { describe, expect, it } from "vitest";

import type { FounderContact } from "@/lib/api-client/client";

import { contactFor, customerKey, reachFor, statusLabel, withoutFounderContacts } from "./outreach";

const named = (url: string | null, kind = "company", name = "Acme") => ({
  kind: kind as "company",
  name,
  url,
});

describe("customerKey", () => {
  it("uses the host and path, lower case, without www and the trailing slash", () => {
    expect(customerKey(named("https://www.AcmeCloud.io/team/"))).toBe("acmecloud.io/team");
    expect(customerKey(named("acmecloud.io"))).toBe("acmecloud.io");
    expect(customerKey(named("https://acmecloud.io/"))).toBe("acmecloud.io");
  });
  it("ignores the query and the fragment", () => {
    expect(customerKey(named("https://acmecloud.io/a?x=1#top"))).toBe("acmecloud.io/a");
  });
  it("falls back to the kind and the lower-case name without a website", () => {
    expect(customerKey(named(null, "place", " Blue Door Cafe "))).toBe("place:blue door cafe");
  });
});

type Route = "email" | "contact_form" | "join_link" | "profile" | "phone" | "none";

function contact(
  over: {
    product_id?: string;
    email?: string | null;
    email_status?: string | null;
    route?: Route;
    link?: string;
  } = {},
) {
  const { route = "none", link, ...rest } = over;
  return {
    person_id: "p1",
    product_id: "prod",
    customer_key: "acmecloud.io",
    email: null,
    email_status: null,
    customer: { contact: { route, link } },
    ...rest,
  } as unknown as FounderContact;
}

describe("contactFor", () => {
  it("finds the contact of this product and customer", () => {
    const list = [contact(), contact({ product_id: "other" })];
    expect(contactFor(list, "prod", named("https://www.acmecloud.io/"))?.person_id).toBe("p1");
    expect(contactFor(list, "prod", named("https://other.io"))).toBeNull();
    expect(
      contactFor([contact({ product_id: "other" })], "prod", named("acmecloud.io")),
    ).toBeNull();
  });
});

describe("reachFor", () => {
  it("offers the email actions for a checked address", () => {
    const reach = reachFor(contact({ email: "a@b.co", email_status: "verified" }));
    expect(reach.actions).toEqual(["send", "gmail_draft", "send_later"]);
    expect(reach.trusted).toBe(true);
  });
  it("hides Send later for an address that is not checked", () => {
    const reach = reachFor(contact({ email: "a@b.co", email_status: "unverified" }));
    expect(reach.actions).toEqual(["send", "gmail_draft"]);
    expect(reach.trusted).toBe(false);
  });
  it.each(["accept_all", "guessed", "unknown", "bounced", "something_new"])(
    "never offers Send later for %s",
    (status) => {
      const reach = reachFor(contact({ email: "a@b.co", email_status: status as never }));
      expect(reach.trusted).toBe(false);
      expect(reach.actions).not.toContain("send_later");
    },
  );
  it("copies and opens the contact page for a contact form", () => {
    const reach = reachFor(contact({ route: "contact_form", link: "https://x.io/c" }));
    expect(reach).toMatchObject({
      kind: "contact_form",
      actions: ["copy_open_contact"],
      link: "https://x.io/c",
    });
  });
  it("copies and opens the page for a join link or a profile", () => {
    for (const route of ["join_link", "profile"]) {
      const reach = reachFor(contact({ route: route as Route, link: "https://x.io/j" }));
      expect(reach.actions).toEqual(["copy_open_page"]);
    }
  });
  it("only copies for a phone, nothing, or an email route with no address", () => {
    for (const route of ["phone", "none", "email"]) {
      const reach = reachFor(contact({ route: route as Route }));
      expect(reach).toMatchObject({ kind: "copy", actions: ["copy"] });
    }
  });
  it("only copies when the page has no link to open", () => {
    const reach = reachFor(contact({ route: "contact_form" }));
    expect(reach.actions).toEqual(["copy"]);
  });
  it("shows the email actions once a typed address is saved on a contact form", () => {
    const reach = reachFor(
      contact({
        email: "me@mine.test",
        email_status: "unverified",
        route: "contact_form",
        link: "https://x.io/c",
      }),
    );
    expect(reach.kind).toBe("email");
  });
});

describe("statusLabel", () => {
  it("names each state and nothing for no message", () => {
    expect(statusLabel("draft")).toBe("Draft");
    expect(statusLabel("scheduled")).toBe("Scheduled");
    expect(statusLabel("sent")).toBe("Sent");
    expect(statusLabel("contacted")).toBe("Contacted");
    expect(statusLabel("replied")).toBe("Replied");
    expect(statusLabel("none")).toBeNull();
  });
});

describe("withoutFounderContacts", () => {
  it("drops a thread whose person is already a founder contact", () => {
    const threads = [{ personId: "p1" }, { personId: "p2" }];
    expect(withoutFounderContacts(threads, [{ person_id: "p1" }])).toEqual([{ personId: "p2" }]);
  });
  it("keeps every thread when there are no contacts", () => {
    const threads = [{ personId: "p1" }];
    expect(withoutFounderContacts(threads, [])).toEqual(threads);
  });
});
