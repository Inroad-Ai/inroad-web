import { describe, expect, it } from "vitest";

import type { FounderContact, FounderCustomer, FounderRun } from "@/lib/api-client/client";

import { buildSteps } from "./build-steps";
import { campaignFacts, campaignsOf, percent, suggestedCampaigns } from "./campaigns";
import { liveMarket } from "./live";

const type = (id: string, name: string) => ({
  id,
  kind: "company" as const,
  name,
  description: "",
  signals: [],
  buyer_titles: [],
});

const customer = (rank: number, customerType: string, address?: string): FounderCustomer => ({
  kind: "company",
  checking: false,
  checked: true,
  staff: 0,
  name: `Company ${rank}`,
  url: `https://c${rank}.test`,
  customer_type: customerType,
  why: "",
  rank,
  proof: [],
  contact: {
    route: address ? "email" : "none",
    person: { name: `Person ${rank}`, source_url: "https://c.test", own_site: true },
    email: address ? { value: address, status: "verified", shared_inbox: false } : null,
    people_found: true,
  },
});

const types = [type("clinics", "Dental clinics"), type("gyms", "Gyms")];

describe("campaigns", () => {
  it("counts only what was found for each kind of customer", () => {
    const customers = [
      customer(1, "clinics", "a@c1.test"),
      customer(2, "clinics"),
      customer(3, "clinics"),
      customer(4, "gyms"),
    ];
    const sent = [
      { product_id: "prod", customer_key: "c1.test", status: "sent", person_id: "p" },
    ] as unknown as FounderContact[];
    const [clinics, gyms] = campaignsOf(types, customers, sent, "prod");
    expect(percent(clinics.share)).toBe("75%");
    expect(clinics).toMatchObject({ people: 3, reachable: 1, sent: 1, replied: 0 });
    expect(campaignFacts(gyms).map((fact) => fact.label)).toEqual(["Companies", "People"]);
    expect(campaignsOf(types, [], [], "prod")[0].share).toBe(0);
  });

  it("offers the kinds of customer the website names that no campaign has", () => {
    const read = {
      segments: [
        { name: "dental clinics", why: "Named on the home page", quote: "", url: "" },
        { name: "Vets", why: "A case study", quote: "", url: "" },
      ],
    };
    expect(suggestedCampaigns(read, types).map((each) => each.name)).toEqual(["Vets"]);
    expect(suggestedCampaigns(null, types)).toEqual([]);
  });
});

describe("buildSteps", () => {
  const product = { product: null, customer_types: [] };
  const run = (change: Partial<FounderRun>) =>
    ({ status: "running", customers: [], competitors: [], investors: [], ...change }) as FounderRun;
  const states = (steps: ReturnType<typeof buildSteps>) =>
    Object.fromEntries(steps.map((step) => [step.id, step.state]));

  it("waits, works and is done only as results arrive", () => {
    expect(states(buildSteps(product, null, true))).toMatchObject({
      product: "working",
      companies: "waiting",
    });
    const running = buildSteps(
      product,
      run({ customers: [customer(1, "gyms", "a@c1.test")] }),
      false,
    );
    expect(states(running)).toMatchObject({ companies: "working", people: "working" });
    expect(running.find((step) => step.id === "emails")?.count).toBe(1);
    expect(states(buildSteps(product, run({ status: "completed" }), false))).toMatchObject({
      companies: "done",
      investors: "done",
    });
  });

  it("shows competitors as soon as a running search has them", () => {
    const found = run({
      competitors: [{ name: "Rival", website: "https://rival.test", about: "" }],
    });
    expect(liveMarket(found, "competitors")).toBe(found);
    expect(liveMarket(found, "investors")).toBeNull();
    expect(liveMarket({ ...found, status: "completed" }, "competitors")).toBeNull();
  });
});
