import { describe, expect, it } from "vitest";

import type { FounderContact, FounderCustomer } from "@/lib/api-client/client";

import {
  companyContactLabel,
  contactState,
  filterLeads,
  leadBucket,
  leadsFrom,
  messageStage,
} from "./leads";

const customer = (change: Partial<FounderCustomer> = {}): FounderCustomer => ({
  kind: "company",
  checking: false,
  checked: true,
  staff: 0,
  name: "Acme",
  url: "https://acme.test",
  customer_type: "bootcamps",
  why: "Teaches Docker",
  rank: 1,
  proof: [],
  contact: { route: "none", people_found: false },
  ...change,
});

const started = (change: Partial<FounderContact> = {}) =>
  ({
    person_id: "p1",
    product_id: "prod",
    customer_key: "acme.test",
    email: null,
    email_status: null,
    status: "none",
    ...change,
  }) as unknown as FounderContact;

const email = (status: "verified" | "risky" | "not_checked") => ({
  route: "email" as const,
  person: { name: "Sam Lee", source_url: "https://acme.test/team", own_site: true },
  email: { value: "sam@acme.test", status, shared_inbox: false },
  people_found: true,
});

describe("contactState", () => {
  it("is ready with a checked email and unsure with an unchecked one", () => {
    expect(contactState(customer({ contact: email("verified") }), null)).toBe("ready");
    expect(contactState(customer({ contact: email("risky") }), null)).toBe("unsure");
    expect(contactState(customer({ contact: email("not_checked") }), null)).toBe("unsure");
  });

  it("is not ready when no person is named, or the address is shared", () => {
    const unnamed = customer({ contact: { ...email("verified"), person: null } });
    expect(contactState(unnamed, null)).toBe("company");
    expect(companyContactLabel(unnamed)).toBe("Shared email only");
    const shared = email("verified");
    shared.email.shared_inbox = true;
    expect(contactState(customer({ contact: shared }), null)).toBe("company");
  });

  it("is a company contact with only a contact form, a join page or a phone number", () => {
    const form = customer({
      contact: { route: "contact_form", link: "https://acme.test/contact", people_found: false },
    });
    expect(contactState(form, null)).toBe("company");
    expect(companyContactLabel(form)).toBe("Contact page only");
    const phone = customer({ phone: "+46 8 123 45" });
    expect(contactState(phone, null)).toBe("company");
    expect(companyContactLabel(phone)).toBe("Phone only");
  });

  it("is none when a page route has no usable link", () => {
    const broken = customer({
      contact: { route: "contact_form", link: "javascript:alert(1)", people_found: false },
    });
    expect(contactState(broken, null)).toBe("none");
    expect(contactState(customer(), null)).toBe("none");
  });

  it("uses an address the founder typed in, even when the search found none", () => {
    expect(contactState(customer(), started({ email: "sam@acme.test" }))).toBe("unsure");
    expect(
      contactState(customer(), started({ email: "sam@acme.test", email_status: "verified" })),
    ).toBe("ready");
  });
});

describe("messageStage", () => {
  it("groups scheduled and contacted with sent", () => {
    expect(messageStage(null)).toBe("not_started");
    expect(messageStage(started({ status: "draft" }))).toBe("draft");
    expect(messageStage(started({ status: "scheduled" }))).toBe("sent");
    expect(messageStage(started({ status: "contacted" }))).toBe("sent");
    expect(messageStage(started({ status: "replied" }))).toBe("replied");
  });
});

describe("leadsFrom and filterLeads", () => {
  const list = [
    customer({ rank: 1, name: "No way", url: "https://a.test" }),
    customer({ rank: 2, name: "Unsure", url: "https://b.test", contact: email("risky") }),
    customer({ rank: 3, name: "Ready", url: "https://acme.test", contact: email("verified") }),
  ];
  const contacts = [started({ status: "sent" })];

  it("puts the leads you can contact first, then keeps rank order", () => {
    const leads = leadsFrom(list, contacts, "prod");
    expect(leads.map((lead) => lead.customer.name)).toEqual(["Ready", "Unsure", "No way"]);
    expect(leads[0].stage).toBe("sent");
  });

  it("filters leads with no message by how they can be contacted", () => {
    const leads = leadsFrom(list, [], "prod");
    expect(filterLeads(leads, "any")).toHaveLength(3);
    expect(filterLeads(leads, "ready").map((lead) => lead.customer.name)).toEqual(["Ready"]);
    expect(filterLeads(leads, "unsure").map((lead) => lead.customer.name)).toEqual(["Unsure"]);
    expect(filterLeads(leads, "none").map((lead) => lead.customer.name)).toEqual(["No way"]);
  });

  it("puts a lead with a message under where the message is, as its status shows", () => {
    const leads = leadsFrom(list, contacts, "prod");
    expect(filterLeads(leads, "ready")).toEqual([]);
    expect(filterLeads(leads, "sent").map((lead) => lead.customer.name)).toEqual(["Ready"]);
    expect(leadBucket(leads[0])).toBe("sent");
    expect(filterLeads(leads, "unsure").map((lead) => lead.customer.name)).toEqual(["Unsure"]);
  });
});
