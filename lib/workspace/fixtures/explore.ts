import type { Company, Fact, Person, Role, Signal, Sourced, SourceRow } from "../types";

type Kind = Sourced["source"];

const s = (
  text: string,
  source: Kind,
  readDaysAgo?: number,
  confidence?: Sourced["confidence"],
  sourceUrl?: string,
): Sourced => ({ text, source, readDaysAgo, confidence, sourceUrl });

const fact = (
  label: string,
  text: string,
  source: Kind,
  readDaysAgo: number,
  confidence: Sourced["confidence"],
  sourceUrl: string,
): Fact => ({ label, text, source, readDaysAgo, confidence, sourceUrl });

const sig = (
  id: string,
  daysAgo: number,
  kind: Signal["kind"],
  text: string,
  source: Kind,
  sourceName: string,
): Signal => ({ id, daysAgo, kind, text, source, sourceName });

const role = (
  id: string,
  title: string,
  where: string,
  postedDaysAgo: number,
  evidence: string,
): Role => ({ id, title, where, postedDaysAgo, evidence, fit: null });

const src = (name: string, usedFor: string, readDaysAgo: number): SourceRow => ({
  name,
  usedFor,
  readDaysAgo,
  state: "Read",
});

export const exploreCompanies: Company[] = [
  {
    id: "ferrocell",
    name: "FerroCell",
    domain: "ferrocell.test",
    oneLiner: "Iron-based batteries that store power for 100 hours, sold to grid operators.",
    city: "Rotterdam",
    size: "45 people",
    stage: "Series A",
    context: "explore",
    hiring: { level: "verified", detail: "Hiring for Battery Controls Engineer" },
    inShort:
      "FerroCell builds iron-based flow batteries for utilities that need power to last days, not hours. It closed a EUR 28M Series A and is running its first pilot with a grid operator in the Netherlands.",
    facts: [
      fact("Founded", "2020", "public", 3, "High", "ferrocell.test/about"),
      fact("People", "45 people", "public", 3, "Medium", "ferrocell.test/about"),
      fact(
        "Funding",
        "EUR 28M Series A, announced 41 days ago",
        "public",
        12,
        "High",
        "ferrocell.test/news",
      ),
      fact(
        "How they make money",
        "Sells storage systems to grid operators and charges a yearly service fee",
        "public",
        3,
        "Medium",
        "ferrocell.test/product",
      ),
      fact(
        "Latest movement",
        "First pilot is a 2 MW site, announced 2 days ago",
        "public",
        2,
        "High",
        "ferrocell.test/news",
      ),
    ],
    reasons: [
      s("Works on grid storage, one of the problems you opened in climate tech", "inferred", 0),
      s("Cited by Dr. Amira H. in her long-duration storage paper", "public", 5, "Medium"),
    ],
    mentions: ["The 100-hour pilot with a grid operator", "Series A led by a climate fund"],
    roles: [
      role(
        "ferrocell-r1",
        "Battery Controls Engineer",
        "Rotterdam, hybrid",
        6,
        "Listed on ferrocell.test/careers",
      ),
      role(
        "ferrocell-r2",
        "Firmware Engineer",
        "Rotterdam, hybrid",
        21,
        "Listed on ferrocell.test/careers",
      ),
    ],
    product: {
      description:
        "A modular iron-based battery in shipping-container units. Software manages charge cycles and reports to the grid operator.",
      pricing: "Unknown. Quotes are given to utilities only.",
      customers: ["One Dutch grid operator (pilot)"],
      challenge: s(
        "Iron batteries lose efficiency in round trips, so they only pay off when storage must last many hours.",
        "inferred",
        3,
        "Medium",
      ),
    },
    similar: [
      {
        name: "SaltGrid",
        why: "Also stores energy for many hours.",
        difference: "Stores heat in molten salt instead of charge in iron.",
        companyId: "saltgrid",
      },
      {
        name: "VoltBridge",
        why: "Also builds grid storage projects.",
        difference: "Develops lithium projects rather than making a new battery.",
        companyId: "voltbridge",
      },
    ],
    signals: [
      sig(
        "ferrocell-s1",
        2,
        "Product",
        "Announced a 2 MW pilot with a grid operator",
        "public",
        "ferrocell.test/news",
      ),
      sig(
        "ferrocell-s2",
        6,
        "Hiring",
        "Hiring for Battery Controls Engineer",
        "verified",
        "ferrocell.test/careers",
      ),
      sig(
        "ferrocell-s3",
        41,
        "Funding",
        "EUR 28M Series A announced",
        "public",
        "ferrocell.test/news",
      ),
    ],
    sources: [
      src("ferrocell.test/about", "Facts and team", 3),
      src("ferrocell.test/careers", "Open roles", 3),
      src("ferrocell.test/news", "Funding and pilot", 2),
    ],
    peopleIds: ["dr-amira-h", "priya-t"],
    tags: ["Grid storage", "Iron batteries", "Series A"],
  },
  {
    id: "saltgrid",
    name: "SaltGrid",
    domain: "saltgrid.test",
    oneLiner: "Stores heat in molten salt and turns it back into power for industrial sites.",
    city: "Hamburg",
    size: "80 people",
    stage: "Series B",
    context: "explore",
    hiring: { level: "post", detail: "Posted that they are hiring a plant controls engineer" },
    inShort:
      "SaltGrid builds thermal storage for factories and small grids. Its second plant opened this year. Revenue comes from selling plants and from long-term heat contracts.",
    facts: [
      fact("Founded", "2018", "public", 5, "High", "saltgrid.test/about"),
      fact("People", "80 people", "public", 5, "Medium", "saltgrid.test/about"),
      fact(
        "Funding",
        "Series B of EUR 60M, announced 5 months ago",
        "public",
        30,
        "High",
        "saltgrid.test/news",
      ),
      fact(
        "How they make money",
        "Sells plants, then charges per unit of heat delivered",
        "public",
        5,
        "Medium",
        "saltgrid.test/product",
      ),
      fact(
        "Team note",
        "Co-founder Marco S. mentors early founders",
        "public",
        5,
        "Medium",
        "saltgrid.test/team",
      ),
    ],
    reasons: [
      s("Works on grid storage with a different approach from FerroCell", "inferred", 0),
      s("Its co-founder talks about mentoring early founders", "public", 5, "Medium"),
    ],
    mentions: ["Second plant opened", "Heat contracts instead of one-off sales"],
    roles: [],
    product: {
      description:
        "Insulated tanks of molten salt heated with surplus power, then used for process heat or steam turbines.",
      pricing: "Unknown.",
      customers: ["Two chemical plants in Germany", "One district heating network"],
      challenge: s(
        "Heat is easy to store but harder to turn back into power, so sales lean on industrial heat users.",
        "inferred",
        5,
        "Medium",
      ),
    },
    similar: [
      {
        name: "FerroCell",
        why: "Long-duration storage for grid operators.",
        difference: "Stores charge, not heat.",
        companyId: "ferrocell",
      },
    ],
    signals: [
      sig(
        "saltgrid-s1",
        4,
        "Hiring",
        "Posted on LinkedIn that they are hiring a plant controls engineer",
        "signal",
        "LinkedIn post",
      ),
      sig(
        "saltgrid-s2",
        18,
        "Product",
        "Second plant started operation",
        "public",
        "saltgrid.test/news",
      ),
      sig(
        "saltgrid-s3",
        150,
        "Funding",
        "Series B of EUR 60M announced",
        "public",
        "saltgrid.test/news",
      ),
    ],
    sources: [
      src("saltgrid.test/about", "Facts and team", 5),
      src("saltgrid.test/news", "Funding and plants", 5),
      src("LinkedIn post", "Hiring post", 4),
    ],
    peopleIds: ["marco-s"],
    tags: ["Grid storage", "Thermal storage", "Series B"],
  },
  {
    id: "voltbridge",
    name: "VoltBridge",
    domain: "voltbridge.test",
    oneLiner: "Develops and finances grid-scale battery projects across southern Europe.",
    city: "Madrid",
    size: "30 people",
    stage: "Seed",
    context: "explore",
    hiring: {
      level: "signal",
      detail: "Possible signal: a fund page lists VoltBridge as a portfolio company",
    },
    inShort:
      "VoltBridge finds sites, secures grid connections and sells finished battery projects to infrastructure funds. A fund portfolio page lists it, but no round amount is stated.",
    facts: [
      fact("Founded", "2022", "public", 7, "High", "voltbridge.test/about"),
      fact("People", "30 people", "public", 7, "Low", "voltbridge.test/about"),
      fact(
        "Funding",
        "Listed on a fund portfolio page; amount not stated",
        "signal",
        6,
        "Low",
        "meridianfund.test/portfolio",
      ),
      fact(
        "How they make money",
        "Earns a development fee when a project is sold to an infrastructure fund",
        "public",
        7,
        "Medium",
        "voltbridge.test/model",
      ),
    ],
    reasons: [
      s(
        "Works on grid storage from the project side, a different view from the makers",
        "inferred",
        0,
      ),
    ],
    mentions: [
      "Pipeline of 1.2 GW of battery sites",
      "Portfolio listing is a signal, not a confirmed round",
    ],
    roles: [],
    product: {
      description: "Project development: land, grid connection permits, and a financing package.",
      pricing: "Unknown.",
      customers: ["Infrastructure funds", "Regional utilities"],
      challenge: s(
        "Grid connection queues in Spain can take years, which delays every project.",
        "inferred",
        7,
        "Medium",
      ),
    },
    similar: [
      {
        name: "FerroCell",
        why: "Both serve grid operators.",
        difference: "Makes a new battery; VoltBridge builds projects with existing ones.",
        companyId: "ferrocell",
      },
    ],
    signals: [
      sig(
        "voltbridge-s1",
        6,
        "Funding",
        "Listed on Meridian Climate Fund portfolio page, amount not stated",
        "signal",
        "meridianfund.test",
      ),
      sig(
        "voltbridge-s2",
        40,
        "Product",
        "Announced a 300 MW site in Andalusia",
        "public",
        "voltbridge.test/news",
      ),
    ],
    sources: [
      src("voltbridge.test/about", "Facts", 7),
      src("meridianfund.test/portfolio", "Portfolio listing", 6),
    ],
    peopleIds: ["priya-t"],
    tags: ["Grid storage", "Project development", "Seed"],
  },
  {
    id: "rebatt",
    name: "Rebatt",
    domain: "rebatt.test",
    oneLiner: "Recovers lithium, nickel and cobalt from used electric vehicle batteries.",
    city: "Lyon",
    size: "60 people",
    stage: "Series A",
    context: "explore",
    hiring: { level: "growth", detail: "Growth signal: a second recycling line opened" },
    inShort:
      "Rebatt shreds and chemically separates used battery packs and sells the metals back to cell makers. It opened a second line nine days ago.",
    facts: [
      fact("Founded", "2019", "public", 9, "High", "rebatt.test/about"),
      fact("People", "60 people", "public", 9, "Medium", "rebatt.test/about"),
      fact(
        "Funding",
        "EUR 22M Series A, announced 8 months ago",
        "public",
        40,
        "High",
        "rebatt.test/news",
      ),
      fact(
        "How they make money",
        "Sells recovered metals and charges a fee for taking packs",
        "public",
        9,
        "Medium",
        "rebatt.test/product",
      ),
    ],
    reasons: [
      s(
        "Works on what happens after batteries wear out, a problem next to grid storage",
        "inferred",
        0,
      ),
    ],
    mentions: ["Second line doubles capacity", "Supplies metals to two cell makers"],
    roles: [],
    product: {
      description:
        "A recycling process that recovers metals from battery packs without burning them.",
      pricing: "Unknown.",
      customers: ["Two European cell makers", "A car maker take-back scheme"],
      challenge: s(
        "Supply of old packs is still small, so the plants run below capacity.",
        "inferred",
        9,
        "Medium",
      ),
    },
    similar: [
      {
        name: "FerroCell",
        why: "Both reduce dependence on mined lithium.",
        difference: "Avoids lithium by design; Rebatt recovers it.",
        companyId: "ferrocell",
      },
    ],
    signals: [
      sig(
        "rebatt-s1",
        9,
        "Product",
        "Second recycling line opened in Lyon",
        "public",
        "rebatt.test/news",
      ),
      sig("rebatt-s2", 240, "Funding", "EUR 22M Series A announced", "public", "rebatt.test/news"),
    ],
    sources: [
      src("rebatt.test/about", "Facts", 9),
      src("rebatt.test/news", "Line opening and funding", 9),
    ],
    peopleIds: [],
    tags: ["Battery recycling", "Materials", "Series A"],
  },
  {
    id: "gridmind",
    name: "GridMind",
    domain: "gridmind.test",
    oneLiner: "Forecasts power demand and wind output so grid operators can plan storage.",
    city: "London",
    size: "25 people",
    stage: "Seed",
    context: "explore",
    hiring: { level: "verified", detail: "Hiring for Machine Learning Engineer" },
    inShort:
      "GridMind sells forecasting software to grid operators and storage owners. It is a small team of data scientists and one of the few software-first companies in this space.",
    facts: [
      fact("Founded", "2021", "public", 3, "High", "gridmind.test/about"),
      fact("People", "25 people", "public", 3, "Medium", "gridmind.test/about"),
      fact(
        "Funding",
        "EUR 6M Seed, announced 10 months ago",
        "public",
        25,
        "High",
        "gridmind.test/news",
      ),
      fact(
        "How they make money",
        "Subscription priced per site, billed yearly",
        "public",
        3,
        "Medium",
        "gridmind.test/pricing",
      ),
    ],
    reasons: [
      s("Software company inside grid storage, which is where software people fit", "inferred", 0),
    ],
    mentions: ["Forecasts used by two grid operators", "Python and Rust stack"],
    roles: [
      role(
        "gridmind-r1",
        "Machine Learning Engineer",
        "London or remote UK",
        3,
        "Listed on gridmind.test/careers",
      ),
    ],
    product: {
      description: "Forecasting API and a dashboard that shows when to charge and discharge.",
      pricing: "From EUR 2,000 per site per year.",
      customers: ["Two grid operators", "Four storage owners"],
      challenge: s(
        "Forecast accuracy drops on days with sudden weather change.",
        "inferred",
        3,
        "Low",
      ),
    },
    similar: [
      {
        name: "PeakShift",
        why: "Software for flexible power use.",
        difference: "Controls building loads; GridMind forecasts.",
        companyId: "peakshift",
      },
    ],
    signals: [
      sig(
        "gridmind-s1",
        3,
        "Hiring",
        "Hiring for Machine Learning Engineer",
        "verified",
        "gridmind.test/careers",
      ),
      sig(
        "gridmind-s2",
        25,
        "Product",
        "Launched a 48-hour wind forecast",
        "public",
        "gridmind.test/news",
      ),
    ],
    sources: [
      src("gridmind.test/about", "Facts", 3),
      src("gridmind.test/careers", "Open roles", 3),
      src("gridmind.test/pricing", "Price", 3),
    ],
    peopleIds: [],
    tags: ["Forecasting", "Software", "Seed"],
  },
  {
    id: "peakshift",
    name: "PeakShift",
    domain: "peakshift.test",
    oneLiner: "Moves heating and cooling in office buildings to hours when power is cheap.",
    city: "Amsterdam",
    size: "35 people",
    stage: "Series A",
    context: "explore",
    hiring: { level: "unknown" },
    inShort:
      "PeakShift connects to building controls and shifts loads away from peak hours. Landlords share the savings. Priya T. joined its board this month.",
    facts: [
      fact("Founded", "2020", "public", 4, "High", "peakshift.test/about"),
      fact("People", "35 people", "public", 4, "Medium", "peakshift.test/about"),
      fact(
        "Funding",
        "EUR 14M Series A, announced 7 months ago",
        "public",
        15,
        "High",
        "peakshift.test/news",
      ),
      fact(
        "How they make money",
        "Takes a share of the energy savings it creates",
        "public",
        4,
        "Medium",
        "peakshift.test/pricing",
      ),
    ],
    reasons: [s("Works on demand flexibility, the other side of grid storage", "inferred", 0)],
    mentions: ["Runs in 120 office buildings", "Launched a tariff optimiser"],
    roles: [],
    product: {
      description:
        "A controller and cloud service that schedules building loads against power prices.",
      pricing: "Share of savings, no upfront fee.",
      customers: ["Three Dutch landlords", "One Belgian property fund"],
      challenge: s(
        "Savings depend on tariffs, which change when regulators change them.",
        "inferred",
        4,
        "Medium",
      ),
    },
    similar: [
      {
        name: "GridMind",
        why: "Software that helps balance the grid.",
        difference: "Forecasts for operators; PeakShift acts inside buildings.",
        companyId: "gridmind",
      },
    ],
    signals: [
      sig(
        "peakshift-s1",
        12,
        "People",
        "Priya T. joined the board",
        "public",
        "peakshift.test/news",
      ),
      sig(
        "peakshift-s2",
        15,
        "Product",
        "Launched a tariff optimiser",
        "public",
        "peakshift.test/news",
      ),
    ],
    sources: [
      src("peakshift.test/about", "Facts", 4),
      src("peakshift.test/news", "Launch and board", 4),
    ],
    peopleIds: ["priya-t"],
    tags: ["Demand flexibility", "Software", "Series A"],
  },
];

export const explorePeople: Person[] = [
  {
    id: "dr-amira-h",
    name: "Dr. Amira H.",
    headline: "Researcher in long-duration storage chemistry, Delft University of Technology",
    kind: "Researcher",
    city: "Delft",
    why: [
      s(
        "Her paper on iron-based storage is cited by FerroCell and two other companies you can open",
        "public",
        5,
        "High",
      ),
      s("She publishes a plain-language summary after each paper", "public", 5, "Medium"),
    ],
    talksAbout: [
      {
        daysAgo: 5,
        text: "Published a paper on cycle life of iron flow batteries",
        source: "public",
      },
      {
        daysAgo: 40,
        text: "Spoke at a storage conference about 100-hour systems",
        source: "public",
      },
    ],
    warmPaths: [],
    goals: ["Explore climate tech"],
  },
  {
    id: "marco-s",
    name: "Marco S.",
    headline: "Co-founder of SaltGrid, mentors early climate founders",
    kind: "Founder",
    companyId: "saltgrid",
    companyName: "SaltGrid",
    city: "Hamburg",
    why: [
      s("He built thermal storage from a university project to Series B", "public", 5, "High"),
      s("He asked about mentoring in a public post last week", "public", 7, "Medium"),
    ],
    talksAbout: [
      {
        daysAgo: 7,
        text: "Wrote that early founders should ask utilities for pilots first",
        source: "public",
      },
      { daysAgo: 20, text: "Spoke at Climate Tech Berlin", source: "public" },
    ],
    warmPaths: [
      {
        viaName: "Priya T.",
        strength: "Strong",
        reason: "Priya T. is an investor in a company that Marco S. advises",
        source: "inferred",
      },
    ],
    goals: ["Explore climate tech", "Meet people"],
  },
  {
    id: "priya-t",
    name: "Priya T.",
    headline: "Partner at Meridian Climate Fund, invests in grid and storage",
    kind: "Investor",
    city: "Amsterdam",
    why: [
      s(
        "Her fund lists FerroCell and VoltBridge, so she sees both ends of grid storage",
        "public",
        6,
        "Medium",
      ),
      s("She joined the PeakShift board this month", "public", 12, "High"),
    ],
    talksAbout: [
      { daysAgo: 12, text: "Joined the board of PeakShift", source: "public" },
      {
        daysAgo: 30,
        text: "Wrote about why long-duration storage needs patient capital",
        source: "public",
      },
    ],
    warmPaths: [],
    goals: ["Explore climate tech"],
  },
  {
    id: "hana-l",
    name: "Hana L.",
    headline: "Co-founder of Rebatt, recycles grid batteries",
    kind: "Founder",
    companyId: "rebatt",
    companyName: "Rebatt",
    city: "Rotterdam",
    why: [
      s("She runs the recycling side of a company in your saved list", "public", 4, "High"),
      s("She wrote about second-life batteries failing at the pack level", "public", 9, "Medium"),
    ],
    talksAbout: [
      {
        daysAgo: 9,
        text: "Explained why packs, not cells, decide second-life value",
        source: "public",
      },
    ],
    warmPaths: [],
    goals: ["Explore climate tech"],
  },
  {
    id: "tomasz-w",
    name: "Tomasz W.",
    headline: "Founder of VoltBridge, grid interconnection software",
    kind: "Founder",
    companyId: "voltbridge",
    companyName: "VoltBridge",
    city: "Warsaw",
    why: [
      s("He started VoltBridge after a decade at a transmission operator", "public", 8, "High"),
      s("He posts weekly notes on interconnection queue delays", "public", 3, "Medium"),
    ],
    talksAbout: [
      { daysAgo: 3, text: "Posted a note on queue delays in three countries", source: "public" },
    ],
    warmPaths: [],
    goals: ["Explore climate tech"],
  },
  {
    id: "jonas-e",
    name: "Jonas E.",
    headline: "Angel investor, former operator at a solar developer",
    kind: "Investor",
    city: "Copenhagen",
    why: [
      s("He backs seed rounds in grid software, which matches GridMind", "public", 10, "Medium"),
    ],
    talksAbout: [
      { daysAgo: 10, text: "Wrote what he looks for in a first climate cheque", source: "public" },
    ],
    warmPaths: [],
    goals: ["Explore climate tech"],
  },
  {
    id: "dr-lucia-p",
    name: "Dr. Lucia P.",
    headline: "Researcher in grid forecasting at a technical university",
    kind: "Researcher",
    city: "Delft",
    why: [s("Her forecasting model is cited by GridMind and PeakShift", "public", 14, "High")],
    talksAbout: [
      { daysAgo: 14, text: "Published results on day-ahead load forecasting", source: "public" },
    ],
    warmPaths: [],
    goals: ["Explore climate tech"],
  },
];

/* Industry data for the Explore journey. */

export interface SubArea {
  name: string;
  companies: number;
  rounds12m: number;
  hiring90d: number;
  /** Where software people fit, for the opt-in "Show which fit you". */
  fit: { level: "High" | "Medium" | "Low"; why: string };
}

export interface Approach {
  name: string;
  how: string;
  tradeoff: string;
  companyIds: string[];
}

export interface Problem {
  slug: string;
  title: string;
  summary: string;
  /** Companies that say they work on this, read from public pages. */
  companyCount: number;
  /** The ones researched in full. */
  companyIds: string[];
  approaches?: Approach[];
  softwareFit?: Sourced[];
}

export interface PrimerSection {
  heading: string;
  /** Paragraphs with [n] markers that point at the source list. */
  paragraphs: string[];
}

export interface Primer {
  readMinutes: number;
  readDaysAgo: number;
  sections: PrimerSection[];
  sources: { name: string; url: string; readDaysAgo: number }[];
}

export interface Industry {
  slug: string;
  name: string;
  blurb: string;
  keywords: string[];
  subAreas: SubArea[];
  problems: Problem[];
  paragraph: string;
  countsCaption: Sourced;
  primer?: Primer;
}

const caption = (days: number): Sourced =>
  s(
    "Counts come from public funding announcements and company job pages",
    "public",
    days,
    "Medium",
  );

const fit = (level: "High" | "Medium" | "Low", why: string) => ({ level, why });

export const INDUSTRIES: Industry[] = [
  {
    slug: "climate-tech",
    name: "Climate tech",
    blurb: "Storage, recycling, and software for a power grid that runs on wind and sun.",
    keywords: [
      "climate",
      "energy",
      "battery",
      "batteries",
      "grid",
      "carbon",
      "solar",
      "storage",
      "renewable",
      "recycling",
    ],
    subAreas: [
      {
        name: "Grid storage",
        companies: 47,
        rounds12m: 11,
        hiring90d: 62,
        fit: fit("Medium", "Controls and firmware roles, and a few forecasting teams"),
      },
      {
        name: "Battery recycling",
        companies: 23,
        rounds12m: 5,
        hiring90d: 18,
        fit: fit("Low", "Mostly process engineering and chemistry"),
      },
      {
        name: "Grid software",
        companies: 31,
        rounds12m: 8,
        hiring90d: 54,
        fit: fit("High", "Forecasting, optimisation and data platforms"),
      },
      {
        name: "Demand flexibility",
        companies: 19,
        rounds12m: 4,
        hiring90d: 27,
        fit: fit("High", "Building controls, pricing and mobile apps"),
      },
    ],
    problems: [
      {
        slug: "grid-storage",
        title: "Storing power for days, not hours",
        summary:
          "Wind and sun stop for days. Lithium batteries last about four hours. Companies here try to cover the gap.",
        companyCount: 47,
        companyIds: ["ferrocell", "saltgrid", "voltbridge"],
        approaches: [
          {
            name: "New chemistry",
            how: "Replace lithium with cheaper metals such as iron so a battery can be larger and last longer.",
            tradeoff: "Lower round-trip efficiency; few units built so far.",
            companyIds: ["ferrocell"],
          },
          {
            name: "Heat storage",
            how: "Store surplus power as heat in molten salt or rock and use it later for industry or steam.",
            tradeoff: "Cheap to store, harder to turn back into electricity.",
            companyIds: ["saltgrid"],
          },
          {
            name: "More projects with today's batteries",
            how: "Develop sites, connections and finance for lithium batteries and sell them to funds.",
            tradeoff:
              "Works now, but only for storage up to a few hours and slowed by connection queues.",
            companyIds: ["voltbridge"],
          },
        ],
        softwareFit: [
          s(
            "Battery controls and firmware: charge cycles for new chemistries have no standard",
            "inferred",
            3,
            "Medium",
          ),
          s(
            "Forecasting: deciding when to charge and discharge depends on weather and prices",
            "inferred",
            3,
            "Medium",
          ),
          s(
            "Project tooling: grid connection queues are tracked in spreadsheets by most developers",
            "inferred",
            7,
            "Low",
          ),
        ],
      },
      {
        slug: "battery-recycling",
        title: "What happens to batteries when they wear out",
        summary:
          "The first wave of electric vehicle packs reaches end of life this decade. Few plants can process them.",
        companyCount: 23,
        companyIds: ["rebatt"],
        approaches: [
          {
            name: "Mechanical shredding",
            how: "Shred packs and separate the powder by density.",
            tradeoff: "Simple, but recovers fewer metals.",
            companyIds: [],
          },
          {
            name: "Chemical separation",
            how: "Dissolve the powder and recover each metal as a salt.",
            tradeoff: "Higher yield; needs careful waste handling.",
            companyIds: ["rebatt"],
          },
          {
            name: "Reuse before recycling",
            how: "Test packs and sell healthy ones for stationary storage.",
            tradeoff: "Needs fast, trusted testing of each pack.",
            companyIds: [],
          },
        ],
        softwareFit: [
          s(
            "Pack testing and traceability software is mostly built in-house today",
            "inferred",
            9,
            "Low",
          ),
        ],
      },
      {
        slug: "grid-forecasting",
        title: "Knowing what the grid will need tomorrow",
        summary:
          "Operators plan storage and backup around forecasts. Small errors cost money on volatile days.",
        companyCount: 31,
        companyIds: ["gridmind"],
        approaches: [
          {
            name: "Weather-first models",
            how: "Start from weather data and map it to wind and sun output.",
            tradeoff: "Strong on average days, weak on sudden change.",
            companyIds: ["gridmind"],
          },
          {
            name: "Asset-level learning",
            how: "Learn from each site's own history.",
            tradeoff: "Needs months of data per site.",
            companyIds: [],
          },
          {
            name: "Market signals",
            how: "Use bid and price data to infer demand.",
            tradeoff: "Only works in open power markets.",
            companyIds: [],
          },
        ],
        softwareFit: [
          s(
            "Machine learning and data engineering are the core of this problem",
            "inferred",
            3,
            "High",
          ),
        ],
      },
      {
        slug: "demand-flexibility",
        title: "Using power when it is cheap",
        summary:
          "Buildings use power at the wrong hours. Shifting loads can replace storage that would otherwise be built.",
        companyCount: 19,
        companyIds: ["peakshift"],
        approaches: [
          {
            name: "Building controls",
            how: "Connect to heating and cooling and schedule them.",
            tradeoff: "Every building has different equipment.",
            companyIds: ["peakshift"],
          },
          {
            name: "Home devices",
            how: "Shift charging of cars and water heaters.",
            tradeoff: "Many small devices; needs user trust.",
            companyIds: [],
          },
          {
            name: "Industrial loads",
            how: "Pause large processes for short periods.",
            tradeoff: "Fewer customers, larger sizes.",
            companyIds: [],
          },
        ],
        softwareFit: [
          s("Device integration and pricing models for savings sharing", "inferred", 4, "Medium"),
        ],
      },
    ],
    paragraph:
      "Climate tech here means companies that keep a grid running on wind and sun. The money has moved from making panels to storing and steering power. Storage companies need years to prove hardware, so they hire slowly for specialist roles. Software companies sit beside them and hire faster. Most funding is Series A or B and many companies list pilots, not paying customers.",
    countsCaption: caption(3),
    primer: {
      readMinutes: 6,
      readDaysAgo: 2,
      sources: [
        {
          name: "Grid storage market overview, public report",
          url: "iea-storage.test/overview",
          readDaysAgo: 2,
        },
        {
          name: "FerroCell news and pilot announcement",
          url: "ferrocell.test/news",
          readDaysAgo: 2,
        },
        { name: "SaltGrid about and plant pages", url: "saltgrid.test/about", readDaysAgo: 5 },
        {
          name: "Dr. Amira H., paper on iron flow batteries",
          url: "tudelft-storage.test/papers",
          readDaysAgo: 5,
        },
        { name: "Rebatt news", url: "rebatt.test/news", readDaysAgo: 9 },
      ],
      sections: [
        {
          heading: "Why storage matters",
          paragraphs: [
            "Wind and solar make power when the weather allows, not when people need it. Lithium batteries cover a few hours of that gap [1]. Calm, cloudy stretches can last days, and nothing common today covers them [1].",
            "That is why companies now try new materials and new designs for storage that lasts a hundred hours [2].",
          ],
        },
        {
          heading: "Three ways to store more",
          paragraphs: [
            "One group replaces lithium with cheaper metals such as iron. These batteries can be built large, but they return less of the power that goes in [2][4].",
            "A second group stores heat in molten salt and uses it for industry or turbines [3]. A third builds more lithium projects, and is limited by waiting lines to connect to the grid [1].",
          ],
        },
        {
          heading: "What happens afterwards",
          paragraphs: [
            "Used batteries become a materials source. Recyclers recover lithium, nickel and cobalt and sell them back to cell makers [5]. The supply of old packs is still small, so most plants run below capacity [5].",
          ],
        },
        {
          heading: "Where the jobs are",
          paragraphs: [
            "Hardware companies hire controls and firmware engineers in small numbers. Forecasting and building-control software teams hire faster and across more countries [1][2]. Pilots with grid operators are the main sign that a company is moving past the lab [2].",
          ],
        },
      ],
    },
  },
  {
    slug: "ai-infrastructure",
    name: "AI infrastructure",
    blurb: "Chips, clusters and tools that train and serve models.",
    keywords: ["ai", "gpu", "model", "models", "machine learning", "inference", "compute", "llm"],
    subAreas: [
      {
        name: "Inference serving",
        companies: 64,
        rounds12m: 22,
        hiring90d: 140,
        fit: fit("High", "Backend, systems and distributed computing"),
      },
      {
        name: "GPU clouds",
        companies: 28,
        rounds12m: 9,
        hiring90d: 71,
        fit: fit("High", "Scheduling, networking and platform work"),
      },
      {
        name: "Data tooling",
        companies: 52,
        rounds12m: 14,
        hiring90d: 88,
        fit: fit("High", "Pipelines, storage and quality checks"),
      },
    ],
    problems: [
      {
        slug: "serving-cost",
        title: "Making models cheaper to run",
        summary: "Serving costs limit what products can offer.",
        companyCount: 64,
        companyIds: [],
      },
      {
        slug: "gpu-scheduling",
        title: "Sharing scarce GPUs fairly",
        summary: "Teams wait for hardware that sits idle part of the day.",
        companyCount: 28,
        companyIds: [],
      },
    ],
    paragraph:
      "AI infrastructure companies sell the plumbing under model products. Most are young and hire backend and systems engineers in large numbers.",
    countsCaption: caption(6),
  },
  {
    slug: "fintech-mena",
    name: "Fintech in MENA",
    blurb: "Payments, lending and compliance for the Middle East and North Africa.",
    keywords: ["fintech", "payments", "bank", "banking", "lending", "mena", "gulf", "compliance"],
    subAreas: [
      {
        name: "Payments",
        companies: 92,
        rounds12m: 14,
        hiring90d: 110,
        fit: fit("High", "Backend and reliability engineering"),
      },
      {
        name: "Lending",
        companies: 61,
        rounds12m: 9,
        hiring90d: 48,
        fit: fit("High", "Risk models and data pipelines"),
      },
      {
        name: "Compliance",
        companies: 57,
        rounds12m: 5,
        hiring90d: 31,
        fit: fit("Medium", "Rules engines and identity checks"),
      },
    ],
    problems: [
      {
        slug: "cross-border",
        title: "Sending money home cheaply",
        summary: "Remittances from the Gulf are large, slow and costly.",
        companyCount: 38,
        companyIds: [],
      },
      {
        slug: "thin-credit",
        title: "Lending to people with no credit file",
        summary: "Many borrowers have no history a bank can read.",
        companyCount: 24,
        companyIds: [],
      },
    ],
    paragraph:
      "Fintech in MENA grows around payments and remittances. Many companies are licensed in one country and expand one market at a time.",
    countsCaption: caption(6),
  },
  {
    slug: "developer-tools",
    name: "Developer tools",
    blurb: "CI, observability and security for teams that ship software.",
    keywords: ["developer", "devtools", "ci", "observability", "logging", "security", "testing"],
    subAreas: [
      {
        name: "CI and testing",
        companies: 140,
        rounds12m: 17,
        hiring90d: 160,
        fit: fit("High", "Build systems and distributed jobs"),
      },
      {
        name: "Observability",
        companies: 190,
        rounds12m: 21,
        hiring90d: 230,
        fit: fit("High", "Data pipelines and storage engines"),
      },
      {
        name: "Security",
        companies: 150,
        rounds12m: 19,
        hiring90d: 175,
        fit: fit("High", "Static analysis and cloud APIs"),
      },
    ],
    problems: [
      {
        slug: "flaky-tests",
        title: "Tests that fail at random",
        summary: "Teams rerun builds instead of fixing tests.",
        companyCount: 36,
        companyIds: [],
      },
      {
        slug: "log-costs",
        title: "Logs that cost more than the servers",
        summary: "Storing every log line gets expensive fast.",
        companyCount: 44,
        companyIds: [],
      },
    ],
    paragraph:
      "Developer tools companies sell to engineers, often bottom-up. Most hiring is for software roles.",
    countsCaption: caption(6),
  },
  {
    slug: "health-tech",
    name: "Health tech",
    blurb: "Software and devices for clinics, patients and insurers.",
    keywords: ["health", "clinic", "medical", "patient", "hospital", "care"],
    subAreas: [
      {
        name: "Clinic software",
        companies: 71,
        rounds12m: 12,
        hiring90d: 95,
        fit: fit("High", "Scheduling, records and integrations"),
      },
      {
        name: "Remote monitoring",
        companies: 34,
        rounds12m: 7,
        hiring90d: 40,
        fit: fit("Medium", "Devices and data pipelines"),
      },
      {
        name: "Insurance technology",
        companies: 26,
        rounds12m: 5,
        hiring90d: 33,
        fit: fit("Medium", "Claims and compliance systems"),
      },
    ],
    problems: [
      {
        slug: "no-shows",
        title: "Missed appointments",
        summary: "Clinics lose income when patients do not show up.",
        companyCount: 40,
        companyIds: [],
      },
      {
        slug: "records-access",
        title: "Records that follow the patient",
        summary: "Records sit in systems that do not talk to each other.",
        companyCount: 31,
        companyIds: [],
      },
    ],
    paragraph:
      "Health tech is slow to sell into and regulated, so companies stay small longer. Clinic software is the busiest sub-area.",
    countsCaption: caption(6),
  },
  {
    slug: "open-source",
    name: "Open source companies",
    blurb: "Companies that build their product in the open and sell hosting or support.",
    keywords: ["open source", "opensource", "oss", "github", "self-hosted", "commercial open"],
    subAreas: [
      {
        name: "Databases",
        companies: 42,
        rounds12m: 6,
        hiring90d: 58,
        fit: fit("High", "Storage engines and query planning"),
      },
      {
        name: "Infrastructure",
        companies: 63,
        rounds12m: 8,
        hiring90d: 71,
        fit: fit("High", "Kubernetes, networking and runtimes"),
      },
      {
        name: "Applications",
        companies: 45,
        rounds12m: 4,
        hiring90d: 33,
        fit: fit("Medium", "Product engineering in public"),
      },
    ],
    problems: [
      {
        slug: "paying-users",
        title: "Turning users into paying customers",
        summary: "Most people run the free version forever.",
        companyCount: 51,
        companyIds: [],
      },
      {
        slug: "maintainer-load",
        title: "Too much work for too few maintainers",
        summary: "Issues and pull requests pile up faster than reviews.",
        companyCount: 19,
        companyIds: [],
      },
    ],
    paragraph:
      "Open source companies grow from a community first. Contributing to the project is the usual way in.",
    countsCaption: caption(6),
  },
];

export const DEFAULT_INDUSTRY = "climate-tech";

export const industryBySlug = (slug: string) => INDUSTRIES.find((i) => i.slug === slug);

/** Mock match for the E-01 input: the first industry with a keyword in the text. */
export function matchIndustry(text: string): Industry | null {
  const t = text.toLowerCase();
  if (!t.trim()) return null;
  return (
    INDUSTRIES.find((i) => i.keywords.some((k) => new RegExp(`(^|[^a-z])${k}`).test(t))) ?? null
  );
}

/* Movement feed (E-06). */

export type MoveKind = "Funding" | "Hiring" | "Launches" | "People";

export interface Move {
  id: string;
  industry: string;
  daysAgo: number;
  kind: MoveKind;
  text: string;
  /** Extra line when a signal is not a confirmed fact. */
  note?: string;
  source: Kind;
  sourceName: string;
  companyId?: string;
  personId?: string;
}

export const MOVES: Move[] = [
  {
    id: "m-1",
    industry: "climate-tech",
    daysAgo: 2,
    kind: "Launches",
    text: "FerroCell announced a 2 MW pilot with a grid operator",
    source: "public",
    sourceName: "ferrocell.test/news",
    companyId: "ferrocell",
  },
  {
    id: "m-2",
    industry: "climate-tech",
    daysAgo: 3,
    kind: "Hiring",
    text: "Hiring for Machine Learning Engineer at GridMind",
    source: "verified",
    sourceName: "gridmind.test/careers",
    companyId: "gridmind",
  },
  {
    id: "m-3",
    industry: "climate-tech",
    daysAgo: 4,
    kind: "Hiring",
    text: "SaltGrid posted that they are hiring a plant controls engineer",
    note: "A post, not a listed opening.",
    source: "signal",
    sourceName: "LinkedIn post",
    companyId: "saltgrid",
  },
  {
    id: "m-4",
    industry: "climate-tech",
    daysAgo: 5,
    kind: "People",
    text: "Dr. Amira H. published a paper on iron flow battery cycle life",
    source: "public",
    sourceName: "tudelft-storage.test",
    personId: "dr-amira-h",
  },
  {
    id: "m-5",
    industry: "climate-tech",
    daysAgo: 6,
    kind: "Funding",
    text: "VoltBridge appears on the Meridian Climate Fund portfolio page",
    note: "A portfolio listing is a signal. No amount or round is stated.",
    source: "signal",
    sourceName: "meridianfund.test/portfolio",
    companyId: "voltbridge",
  },
  {
    id: "m-6",
    industry: "climate-tech",
    daysAgo: 9,
    kind: "Launches",
    text: "Rebatt opened a second recycling line in Lyon",
    source: "public",
    sourceName: "rebatt.test/news",
    companyId: "rebatt",
  },
  {
    id: "m-7",
    industry: "climate-tech",
    daysAgo: 12,
    kind: "People",
    text: "Priya T. joined the board of PeakShift",
    source: "public",
    sourceName: "peakshift.test/news",
    personId: "priya-t",
    companyId: "peakshift",
  },
  {
    id: "m-8",
    industry: "climate-tech",
    daysAgo: 15,
    kind: "Launches",
    text: "PeakShift launched a tariff optimiser",
    source: "public",
    sourceName: "peakshift.test/news",
    companyId: "peakshift",
  },
  {
    id: "m-9",
    industry: "climate-tech",
    daysAgo: 20,
    kind: "People",
    text: "Marco S. spoke at Climate Tech Berlin",
    source: "public",
    sourceName: "climatetechberlin.test",
    personId: "marco-s",
    companyId: "saltgrid",
  },
  {
    id: "m-10",
    industry: "climate-tech",
    daysAgo: 41,
    kind: "Funding",
    text: "FerroCell announced a EUR 28M Series A",
    source: "public",
    sourceName: "ferrocell.test/news",
    companyId: "ferrocell",
  },
];

/* People tabs (E-05). Communities are not people, so they are listed here. */

export interface Community {
  id: string;
  name: string;
  members: string;
  why: Sourced;
}

export const COMMUNITIES: Community[] = [
  {
    id: "c-1",
    name: "Climate Tech Berlin",
    members: "About 2,400 members",
    why: s("Monthly talks; Marco S. spoke there 20 days ago", "public", 20, "Medium"),
  },
  {
    id: "c-2",
    name: "Long-Duration Storage Forum",
    members: "About 900 members",
    why: s("Open reading group where Dr. Amira H. posts her papers", "public", 5, "Medium"),
  },
  {
    id: "c-3",
    name: "Climate Software Slack",
    members: "About 5,100 members",
    why: s(
      "The main place software people ask about jobs in climate companies",
      "public",
      12,
      "Low",
    ),
  },
];

export const PEOPLE_TABS = ["Founders", "Investors", "Researchers", "Communities"] as const;
export type PeopleTab = (typeof PEOPLE_TABS)[number];

export const PERSON_TAB: Record<string, PeopleTab> = {
  "marco-s": "Founders",
  "priya-t": "Investors",
  "dr-amira-h": "Researchers",
  "hana-l": "Founders",
  "tomasz-w": "Founders",
  "jonas-e": "Investors",
  "dr-lucia-p": "Researchers",
};
