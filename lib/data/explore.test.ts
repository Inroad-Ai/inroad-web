import { describe, expect, it } from "vitest";

import type {
  ApiChanges,
  ApiIndustry,
  ApiMoving,
  ApiPeople,
  ApiPrimer,
  ApiProblem,
} from "@/lib/api-client/explore";

import {
  liveCounts,
  liveIndustry,
  liveMarket,
  liveMoves,
  livePeople,
  livePrimer,
  liveProblem,
  industryNamed,
  movingFilterOf,
  namesIndustry,
} from "./explore";

const industry: ApiIndustry = {
  slug: "climate-tech",
  name: "Climate tech",
  blurb: "Companies cutting emissions.",
  summary: null,
  sub_industries: [
    {
      slug: "energy-storage",
      name: "Energy storage",
      companies: 12,
      funding_rounds_12m: 3,
      hiring_posts_90d: null,
      known_year: 7,
      started_recent: 2,
    },
  ],
  companies_total: 12,
  companies_limit: 100,
  companies_offset: 0,
  companies_has_more: false,
  funding_rounds_12m: 3,
  hiring_posts_90d: null,
  sources_note: "From YC and company sites.",
  read_on: "2026-12-18",
  problems: [
    { slug: "grid-storage", title: "Grid storage", summary: "s", kind: "shared", company_count: 5 },
    { slug: "unknown", title: "Not known yet", summary: "s", kind: "unknown", company_count: 2 },
  ],
  problems_shown_first: 3,
  companies: [],
  primer_ready: false,
  missing: [],
  notes: [],
  version: 1,
  published_at: "2026-12-18T04:00:00Z",
};

describe("liveIndustry", () => {
  it("keeps an unread count as null, never 0", () => {
    const view = liveIndustry(industry);
    expect(view.subAreas[0]).toMatchObject({ rounds12m: 3, hiring90d: null });
    expect(view.paragraph).toBeNull();
  });

  it("leaves the not-placed group out of the problem list", () => {
    expect(liveIndustry(industry).problems.map((p) => p.slug)).toEqual(["grid-storage"]);
  });
});

describe("liveMarket", () => {
  const card = (domain: string, sub_industry: string | null): ApiIndustry["companies"][number] => ({
    domain,
    name: domain,
    sub_industry,
    problem: null,
    problem_slug: null,
    approach: null,
    one_line: null,
    quote: "We store power.",
    quote_url: null,
    sources: [],
    role_words: [],
    software_roles_90d: 0,
    funding_rounds_12m: 0,
    hiring_posts_90d: 0,
  });

  it("names each company's part, and keeps an unknown fact null", () => {
    const market = liveMarket({
      ...industry,
      companies: [card("a.com", "energy-storage"), card("b.com", null)],
    });
    expect(market.companies.map((c) => c.subIndustry)).toEqual(["Energy storage", null]);
    expect(market.companies[0]).toMatchObject({ teamSize: null, foundedYear: null });
  });

  it("gives each part its counts, with new companies null when no start year is known", () => {
    const [known] = industry.sub_industries;
    const { parts } = liveMarket({
      ...industry,
      sub_industries: [known, { ...known, slug: "wind", known_year: 0, started_recent: 0 }],
    });
    expect(parts.map((p) => p.newCompanies)).toEqual([2, null]);
    expect(parts[0]).toMatchObject({ companies: 12, knownYear: 7, rounds12m: 3, hiring90d: null });
  });
});

describe("liveCounts", () => {
  const point: ApiChanges["current"] = {
    version: 2,
    read_on: "2026-12-28",
    published_at: "2026-12-28T04:00:00Z",
    companies: 5,
    funding_rounds_12m: 4,
    hiring_posts_90d: null,
    known_year: 0,
    started_recent: 0,
  };
  const changes: ApiChanges = {
    industry_slug: "climate-tech",
    name: "Climate tech",
    current: point,
    previous: null,
    history: [point],
  };
  it("has no earlier count after one read, and never turns not known into 0", () => {
    expect(liveCounts(changes)).toEqual({
      current: {
        readOn: "2026-12-28",
        companies: 5,
        newCompanies: null,
        rounds12m: 4,
        hiring90d: null,
      },
      previous: null,
    });
  });
});

describe("liveProblem", () => {
  it("links companies to their own site and counts every one placed", () => {
    const company = (domain: string) => ({
      domain,
      name: domain,
      sub_industry: null,
      problem: "Grid storage",
      problem_slug: "grid-storage",
      approach: null,
      one_line: null,
      quote: "We store power.",
      quote_url: null,
      sources: [],
      role_words: [],
      software_roles_90d: 0,
      funding_rounds_12m: 0,
      hiring_posts_90d: 0,
    });
    const problem: ApiProblem = {
      industry_slug: "climate-tech",
      industry_name: "Climate tech",
      slug: "grid-storage",
      title: "Grid storage",
      summary: "s",
      kind: "shared",
      active: false,
      software_fit: null,
      software_roles_90d: 0,
      software_roles: [
        {
          title: "Data Engineer",
          company_name: "Alpha",
          domain: "a.com",
          url: "https://boards.example/alpha/1",
          seen_on: new Date().toISOString().slice(0, 10),
        },
      ],
      approaches: [
        {
          slug: "batteries",
          name: "Batteries",
          software_roles_90d: 0,
          companies: [company("a.com")],
        },
      ],
      other_companies: [company("b.com")],
    };
    const view = liveProblem(problem);
    expect(view.companyCount).toBe(2);
    expect(view.softwareRoles).toEqual([
      {
        title: "Data Engineer",
        companyName: "Alpha",
        companyHref: "https://a.com",
        postingUrl: "https://boards.example/alpha/1",
        daysAgo: 0,
      },
    ]);
    expect(view.active).toBe(false);
    expect(view.approaches[0].companies[0]).toMatchObject({
      href: "https://a.com",
      external: true,
      line: "We store power.",
    });
    expect(view.softwareFit).toEqual([]);
  });
});

describe("livePrimer", () => {
  it("keeps each sentence's source markers", () => {
    const primer: ApiPrimer = {
      industry_slug: "climate-tech",
      industry_name: "Climate tech",
      status: "ready",
      audience: "software",
      written_on: "2026-12-18",
      sections: [
        {
          heading: "What it is",
          sentences: [
            { text: "Storage moves power in time.", sources: [1] },
            { text: "It is growing.", sources: [1, 2] },
          ],
        },
      ],
      sources: [
        { n: 2, title: "Beta", url: null, on: null },
        { n: 1, title: "Alpha", url: "https://alpha.com", on: "2026-12-10" },
      ],
      courses: [],
    };
    const view = livePrimer(primer);
    expect(view?.sections[0].paragraphs[0]).toBe(
      "Storage moves power in time. [1] It is growing. [1] [2]",
    );
    expect(view?.sources.map((s) => s.name)).toEqual(["Alpha", "Beta"]);
  });

  it("is null when no primer is written", () => {
    expect(
      livePrimer({
        industry_slug: "x",
        industry_name: "X",
        status: "not_ready",
        audience: "software",
        written_on: null,
        sections: [],
        sources: [],
        courses: [],
      }),
    ).toBeNull();
  });
});

describe("liveMoves and livePeople", () => {
  it("names each event kind the way the filters do", () => {
    const event = (key: string, kind: ApiMoving["items"][number]["kind"]) => ({
      key,
      kind,
      title: key,
      domain: "a.com",
      company_name: "A",
      happened_on: "2026-12-18",
      proof: "Their page says so.",
      source_url: null,
      source_name: "a.com",
    });
    const moving: ApiMoving = {
      industry_slug: "climate-tech",
      since: "2026-11-18",
      before: null,
      items: [event("f", "funding"), event("l", "launch"), event("o", "other")],
      older_before: null,
    };
    expect(liveMoves(moving).map((m) => m.kind)).toEqual(["Funding", "Launches", "News"]);
  });

  it("puts investors on their own tab and never offers to write", () => {
    const people: ApiPeople = {
      industry_slug: "climate-tech",
      people: [
        {
          key: "k1",
          name: "Kima Ventures",
          role: "Investor, seed",
          kind: "investor",
          why: "Its portfolio page lists 3 climate tech companies.",
          source_url: "https://kima.vc/portfolio",
          source: "portfolio",
        },
      ],
      communities: [],
    };
    const [person] = livePeople(people).people;
    expect(person).toMatchObject({ tab: "Investors", canWrite: false, external: true });
  });
});

describe("industryNamed", () => {
  const all = [
    { slug: "climate-tech", name: "Climate tech" },
    { slug: "health-tech", name: "Health tech" },
    { slug: "ai-infrastructure", name: "AI infrastructure" },
    { slug: "fintech-mena", name: "Fintech in MENA" },
    { slug: "product-design", name: "Product design" },
  ];
  it("finds the industry by its name, slug or a close word", () => {
    expect(industryNamed("Health tech", all)?.slug).toBe("health-tech");
    expect(industryNamed("climate-tech", all)?.slug).toBe("climate-tech");
    expect(industryNamed("AI infra", all)?.slug).toBe("ai-infrastructure");
    expect(industryNamed("fintech in MENA", all)?.slug).toBe("fintech-mena");
    expect(industryNamed("product designing", all)?.slug).toBe("product-design");
  });
  it("names nothing it was not asked for", () => {
    expect(industryNamed("textiles and apparel", all)).toBeUndefined();
    expect(industryNamed("AI video", all)).toBeUndefined();
    expect(industryNamed("AI", all)).toBeUndefined();
    expect(industryNamed("ai", all)).toBeUndefined();
    expect(industryNamed("fintech", all)).toBeUndefined();
    expect(industryNamed("health", all)).toBeUndefined();
    expect(industryNamed("climate finance", all)).toBeUndefined();
    expect(industryNamed("", all)).toBeUndefined();
    expect(industryNamed(undefined, all)).toBeUndefined();
  });
});

describe("unsafe links from published data", () => {
  it("drops a source or profile link that is not http(s)", () => {
    const moving: ApiMoving = {
      industry_slug: "climate-tech",
      since: "2026-11-18",
      before: null,
      items: [
        {
          key: "x",
          kind: "funding",
          title: "x",
          domain: "a.example",
          company_name: "A",
          happened_on: "2026-12-18",
          proof: "p",
          source_url: "javascript:alert(1)",
          source_name: "a",
        },
      ],
      older_before: null,
    };
    const [move] = liveMoves(moving);
    expect(move.sourceUrl).toBeUndefined();
    expect(move.companyHref).toBe("https://a.example");

    const { people, communities } = livePeople({
      industry_slug: "climate-tech",
      people: [
        {
          key: "p",
          name: "Pat Example",
          role: "Founder",
          kind: "founder",
          why: "Named on the team page.",
          source_url: "data:text/html,hi",
          source: "site",
        },
      ],
      communities: [
        { name: "Club", url: "javascript:void(0)", why_join: "Members build storage." },
        { name: "Forum", url: "https://forum.example", why_join: "Weekly calls." },
      ],
    });
    expect(people[0].href).toBeUndefined();
    expect(people[0].why[0].sourceUrl).toBeUndefined();
    expect(communities.map((c) => c.url)).toEqual([undefined, "https://forum.example"]);
  });

  it("keeps a primer source with no safe link as plain text", () => {
    const view = livePrimer({
      industry_slug: "x",
      industry_name: "X",
      status: "ready",
      audience: "software",
      written_on: null,
      sections: [{ heading: "h", sentences: [{ text: "t", sources: [1] }] }],
      sources: [{ n: 1, title: "Alpha", url: "javascript:alert(1)", on: null }],
      courses: [],
    });
    expect(view?.sources[0]).toMatchObject({ name: "Alpha", url: undefined });
  });
});

describe("movingFilterOf", () => {
  it("reads the kinds the question box sends", () => {
    expect(movingFilterOf("hiring")).toBe("Hiring");
    expect(movingFilterOf("funding")).toBe("Funding");
    expect(movingFilterOf("launch")).toBe("Launches");
    expect(movingFilterOf("Launches")).toBe("Launches");
  });
  it("shows everything for a missing or unknown kind", () => {
    expect(movingFilterOf(null)).toBe("All");
    expect(movingFilterOf(undefined)).toBe("All");
    expect(movingFilterOf("")).toBe("All");
    expect(movingFilterOf("toString")).toBe("All");
    expect(movingFilterOf("constructor")).toBe("All");
    expect(movingFilterOf("<script>")).toBe("All");
  });
});

describe("namesIndustry", () => {
  it("is false for a goal that names no industry", () => {
    expect(namesIndustry("Understand an industry")).toBe(false);
    expect(namesIndustry("Explore something new")).toBe(false);
    expect(namesIndustry("Find a software role at a company")).toBe(false);
    expect(namesIndustry("  ")).toBe(false);
    expect(namesIndustry(undefined)).toBe(false);
  });
  it("is true when the words name one", () => {
    expect(namesIndustry("climate tech")).toBe(true);
    expect(namesIndustry("Understand grid storage")).toBe(true);
    expect(namesIndustry("AI video")).toBe(true);
    expect(namesIndustry("Software")).toBe(true);
    expect(namesIndustry("Understand the space industry")).toBe(true);
  });
});
