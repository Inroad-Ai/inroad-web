import { describe, expect, it } from "vitest";

import type { FounderContact } from "@/lib/api-client/client";

import {
  contactFor,
  contactRequest,
  customerKey,
  filterContacts,
  gmailThreadLink,
  mailtoLink,
  mainAction,
  nextFollowUp,
  reachFor,
  statusLabel,
  withoutFounderContacts,
} from "./outreach";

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

describe("mainAction", () => {
  const withEmail = (status: string) =>
    reachFor(contact({ email: "a@b.co", email_status: status }));
  it("sends from Gmail when it is connected, whether or not the address is checked", () => {
    expect(mainAction(withEmail("verified"), "connected", "verified")).toBe("send");
    expect(mainAction(withEmail("unverified"), "connected", "unverified")).toBe("send");
  });
  it("asks to connect Gmail first when it is not connected", () => {
    expect(mainAction(withEmail("verified"), "missing", "verified")).toBe("connect_gmail");
  });
  it("does not offer Send while the connections are still loading as missing", () => {
    expect(mainAction(withEmail("verified"), "loading", "verified")).toBe("send");
  });
  it("asks for another address when this one bounced", () => {
    expect(mainAction(withEmail("bounced"), "connected", "bounced")).toBe("fix_address");
  });
  it("uses the contact page, another page, or a copy without an address", () => {
    const form = reachFor(contact({ route: "contact_form", link: "https://acme.io/contact" }));
    const page = reachFor(contact({ route: "profile", link: "https://acme.io/team" }));
    expect(mainAction(form, "connected", null)).toBe("copy_open_contact");
    expect(mainAction(page, "connected", null)).toBe("copy_open_page");
    expect(mainAction(reachFor(contact()), "connected", null)).toBe("copy");
  });
});

describe("mailtoLink", () => {
  it("fills in the subject and the message, with spaces and line breaks kept", () => {
    const link = mailtoLink("tom@adyen.com", "Hi there", "Line one\nLine two & more");
    expect(link.startsWith("mailto:tom@adyen.com?")).toBe(true);
    const query = new URLSearchParams(link.split("?")[1]);
    expect(query.get("subject")).toBe("Hi there");
    expect(query.get("body")).toBe("Line one\nLine two & more");
    expect(link).not.toContain("+");
  });
});

describe("gmailThreadLink", () => {
  it("opens the conversation in Gmail", () => {
    expect(gmailThreadLink("abc")).toBe("https://mail.google.com/mail/u/0/#all/abc");
  });
});

describe("nextFollowUp", () => {
  it("offers nothing before the first email is sent", () => {
    expect(nextFollowUp([])).toBeNull();
    expect(nextFollowUp([{ sequence: 0, sent: false }])).toBeNull();
  });
  it("offers follow-up 1 once the first email is sent", () => {
    expect(nextFollowUp([{ sequence: 0, sent: true }])).toBe(1);
  });
  it("goes back to a follow-up that is written but not sent", () => {
    expect(
      nextFollowUp([
        { sequence: 0, sent: true },
        { sequence: 1, sent: false },
      ]),
    ).toBe(1);
  });
  it("stops after the last follow-up", () => {
    expect(
      nextFollowUp([
        { sequence: 0, sent: true },
        { sequence: 3, sent: true },
      ]),
    ).toBeNull();
  });
});

describe("filterContacts", () => {
  const row = (status: string, company: string, subject: string | null = null) =>
    ({ status, name: "Tom Adams", subject, customer: { name: company } }) as never;
  const list = [
    row("none", "Oura"),
    row("draft", "Adyen", "Fetching web data"),
    row("sent", "Adthena", "Track competitor ads"),
    row("contacted", "Babel Street"),
    row("replied", "Newtson"),
  ];
  it("shows every contact under All", () => {
    expect(filterContacts(list, "all", "")).toHaveLength(5);
  });
  it("puts a hand-marked contact under Sent", () => {
    expect(filterContacts(list, "sent", "").map((c: never) => c["customer"]["name"])).toEqual([
      "Adthena",
      "Babel Street",
    ]);
  });
  it("puts a customer with no message under Not started", () => {
    expect(filterContacts(list, "not_started", "")).toHaveLength(1);
  });
  it("searches the company, the buyer and the subject, every word", () => {
    expect(filterContacts(list, "all", "competitor ads")).toHaveLength(1);
    expect(filterContacts(list, "all", "tom")).toHaveLength(5);
    expect(filterContacts(list, "draft", "adthena")).toHaveLength(0);
  });
});

describe("contactRequest", () => {
  it("names the company by its key, so a moved rank or a shared name never picks another", () => {
    const docker = {
      ...named("https://meetup.com/docker-lahore/"),
      name: "Docker Lahore",
      rank: 2,
    };
    const twin = { ...named("https://meetup.com/docker-lahore-2"), name: "Docker Lahore", rank: 1 };
    expect(contactRequest("run-new", docker)).toEqual({
      runId: "run-new",
      rank: 2,
      name: "Docker Lahore",
      companyKey: "meetup.com/docker-lahore",
    });
    expect(contactRequest("run-new", twin).companyKey).not.toBe(
      contactRequest("run-new", docker).companyKey,
    );
  });
});
