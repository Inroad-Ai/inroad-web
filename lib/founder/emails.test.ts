import { describe, expect, it } from "vitest";

import type { FounderContact, WaitingDraft } from "@/lib/api-client/client";

import {
  emailAction,
  emailGroup,
  emailQueue,
  nextAfterSend,
  parsePicked,
  theirProofs,
  tomorrowAtNine,
  yourProofs,
  factsFound,
  splitFacts,
  withFact,
} from "./emails";

const draft = (id: string, company: string | null = null): WaitingDraft =>
  ({
    person_id: id,
    person_name: `Person ${id}`,
    company_name: company,
    sequence_index: 0,
    body: "",
    created_at: "2026-01-02T00:00:00Z",
  }) as WaitingDraft;

const contact = (id: string) =>
  ({ person_id: id, customer: { name: `Company ${id}` } }) as FounderContact;

describe("emailQueue", () => {
  it("lists every waiting draft, named by company or person", () => {
    const queue = emailQueue([draft("a", "Acme"), draft("b")], [], []);
    expect(queue.map((e) => e.company)).toEqual(["Acme", "Person b"]);
  });

  it("keeps only the picked ones, in order, written or not", () => {
    const queue = emailQueue([draft("a", "Acme")], [contact("b")], ["b", "a", "unknown"]);
    expect(queue.map((e) => [e.personId, e.createdAt === null])).toEqual([
      ["b", true],
      ["a", false],
    ]);
  });
});

describe("nextAfterSend", () => {
  const queue = emailQueue([draft("a"), draft("b"), draft("c")], [], []);

  it("takes the one after, wrapping round and skipping those already sent", () => {
    expect(nextAfterSend(queue, "b:0", new Set(["b:0"]))?.personId).toBe("c");
    expect(nextAfterSend(queue, "c:0", new Set(["a:0", "c:0"]))?.personId).toBe("b");
  });

  it("takes the first left when the sent one already left the queue", () => {
    expect(nextAfterSend(queue, "z:0", new Set(["z:0"]))?.personId).toBe("a");
    expect(nextAfterSend(queue.slice(0, 1), "a:0", new Set(["a:0"]))).toBeNull();
  });
});

describe("emailAction", () => {
  it("sends an answered one to the reply page", () => {
    expect(emailAction("replied", "p").href).toBe("/messages/p/reply");
    expect(emailAction("sent", "p").href).toBe("/messages/p");
    expect(emailAction("draft", "p").href).toBe("/messages/new?person=p");
  });
});

describe("parsePicked", () => {
  it("drops blanks and repeats", () => {
    expect(parsePicked("a, b,,a")).toEqual(["a", "b"]);
    expect(parsePicked(null)).toEqual([]);
  });
});

describe("tomorrowAtNine", () => {
  it("rolls over the month", () => {
    const at = tomorrowAtNine(new Date(2026, 0, 31, 23, 30));
    expect([at.getMonth(), at.getDate(), at.getHours(), at.getMinutes()]).toEqual([1, 1, 9, 0]);
  });
});

describe("proofs", () => {
  it("tags only their exact words", () => {
    const proofs = theirProofs({
      customer: {
        name: "larkspur",
        why: "They answer guests by hand.",
        proof: [{ quote: "We answer 4,000 questions.", url: "https://larkspur.example/news" }],
      } as FounderContact["customer"],
      site: { url: "javascript:alert(1)", title: "Larkspur" },
    });
    expect(proofs.map((p) => p.tag)).toEqual(["L1", "", ""]);
    expect(proofs[1]?.href).toBeNull();
  });

  it("shows nothing about a product with no one line", () => {
    expect(yourProofs({ one_liner: " " })).toEqual([]);
    expect(yourProofs({ one_liner: "We fix agents." })[0]?.tag).toBe("F1");
  });
});

describe("emailGroup", () => {
  it("never reads an unknown status as checked", () => {
    expect(emailGroup({ email: null, email_status: "verified" })).toBe("none");
    expect(emailGroup({ email: "a@example.com", email_status: "guessed" })).toBe("unchecked");
    expect(emailGroup({ email: "a@example.com", email_status: "published" })).toBe("published");
  });
});

describe("facts found and not used", () => {
  const customer = {
    name: "Marlow",
    why: "",
    proof: [1, 2, 3, 4].map((n) => ({ quote: `Fact ${n}`, url: "https://marlow.example" })),
  };
  const contact = { customer, site: null } as unknown as Parameters<typeof theirProofs>[0];
  const ids = (list: { id: string }[]) => list.map((each) => each.id);

  it("leaves out only what is not beside the email", () => {
    const { shown, unused } = splitFacts(theirProofs(contact), factsFound(contact), "");
    expect(ids(shown)).toEqual(["q0", "q1", "q2"]);
    expect(ids(unused)).toEqual(["q3"]);
  });

  it("keeps what the email uses beside it and lists the rest", () => {
    const { shown, unused } = splitFacts(theirProofs(contact), factsFound(contact), "q3 product");
    expect(ids(shown)).toEqual(["q3"]);
    expect(ids(unused)).toEqual(["q0", "q1", "q2"]);
  });

  it("adds a fact above the sign off, once", () => {
    const once = withFact("Hi Elena,\n\nHello.\n\nSara", "Fact 1");
    expect(once).toBe("Hi Elena,\n\nHello.\n\nI read this about you: “Fact 1”\n\nSara");
    expect(withFact(once, "Fact 1")).toBe(once);
  });
});
