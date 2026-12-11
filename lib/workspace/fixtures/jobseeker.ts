import type { Company, Person, ProvenanceKind, Sourced } from "../types";

/** Mock job seeker data for Ayesha Khan: backend engineer, AI infrastructure, remote EU, seed to Series B. */

export const jobseekerCompanies: Company[] = [
  {
    id: "northwind-labs",
    name: "Northwind Labs",
    domain: "northwindlabs.test",
    oneLiner: "GPU scheduling and inference routing for teams that run their own models.",
    city: "Amsterdam",
    size: "28 people",
    stage: "Seed",
    context: "job",
    score: 86,
    hiring: {
      level: "verified",
      detail: "Senior Backend Engineer, Scheduler, on their careers page",
    },
    inShort:
      "Northwind Labs builds the scheduler that decides which GPU runs which model request. Customers are mid-size AI teams that rent capacity from several clouds. The team is 28 people, mostly in Amsterdam and Lisbon, remote friendly across the EU. They raised a seed round 5 months ago and have one verified backend opening that matches your Go and routing work.",
    facts: [
      {
        label: "Founded",
        text: "2023, Amsterdam",
        source: "public",
        sourceUrl: "northwindlabs.test/about",
        readDaysAgo: 3,
        confidence: "High",
      },
      {
        label: "People",
        text: "28 on the team page",
        source: "public",
        sourceUrl: "northwindlabs.test/team",
        readDaysAgo: 3,
        confidence: "High",
      },
      {
        label: "Funding",
        text: "Seed, 6.5M USD",
        source: "public",
        sourceUrl: "newsdesk.test/northwind-seed",
        readDaysAgo: 3,
        confidence: "Medium",
      },
      {
        label: "Backed by",
        text: "Fieldstone Ventures",
        source: "public",
        sourceUrl: "newsdesk.test/northwind-seed",
        readDaysAgo: 3,
        confidence: "Medium",
      },
      {
        label: "Stack",
        text: "Go, Rust, Kubernetes, Postgres, gRPC",
        source: "verified",
        sourceUrl: "northwindlabs.test/careers/senior-backend",
        readDaysAgo: 3,
        confidence: "High",
      },
    ],
    reasons: [
      {
        text: "The Senior Backend Engineer role asks for Go and Postgres, which are the two things you have used for 4 years.",
        source: "verified",
        sourceUrl: "northwindlabs.test/careers/senior-backend",
        readDaysAgo: 3,
      },
      {
        text: "Your fleet routing work at Green Logistics is close to what their scheduler does.",
        source: "told",
      },
      {
        text: "Remote across the EU, which matches your goal.",
        source: "verified",
        sourceUrl: "northwindlabs.test/careers",
        readDaysAgo: 3,
      },
      {
        text: "Seed stage, inside the range you chose.",
        source: "public",
        sourceUrl: "newsdesk.test/northwind-seed",
        readDaysAgo: 3,
      },
    ],
    mentions: [
      "Their post on bin-packing GPU requests, published 3 weeks ago, uses the same queue approach you built for route batches.",
      "James Okafor, the founder, answers candidate notes himself according to the careers page.",
    ],
    roles: [
      {
        id: "nw-1",
        title: "Senior Backend Engineer, Scheduler",
        where: "Remote EU",
        postedDaysAgo: 3,
        evidence: "Careers page, read 3 days ago",
        fit: 88,
        evidenceKind: "careers",
      },
      {
        id: "nw-2",
        title: "Staff Engineer, Platform",
        where: "Amsterdam or remote EU",
        postedDaysAgo: 6,
        evidence: "James Okafor posted that they are hiring",
        fit: 70,
        evidenceKind: "post",
      },
    ],
    product: {
      description:
        "A scheduler and gateway that places each inference request on the cheapest GPU that meets a latency target, across several clouds.",
      pricing: "Usage based, listed from 0.4 percent of GPU spend. Enterprise plan on request.",
      customers: ["Lumen Speech", "Parcelwise", "Kite Health Labs"],
      challenge: {
        text: "Keeping placement decisions fast as the number of cloud regions grows.",
        source: "inferred",
        confidence: "Medium",
      },
    },
    similar: [
      {
        name: "Vellum Systems",
        why: "Also sits between AI teams and their infrastructure.",
        difference: "Evaluation pipelines rather than scheduling.",
        companyId: "vellum-systems",
      },
      {
        name: "Quarry",
        why: "Another seed-stage AI infrastructure company.",
        difference: "Storage engine, not compute.",
        companyId: "quarry",
      },
    ],
    signals: [
      {
        id: "nw-s1",
        daysAgo: 3,
        kind: "Hiring",
        text: "Senior Backend Engineer, Scheduler listed on the careers page.",
        source: "verified",
        sourceName: "northwindlabs.test/careers",
      },
      {
        id: "nw-s2",
        daysAgo: 6,
        kind: "Hiring",
        text: "James Okafor posted that they are hiring a platform lead.",
        source: "public",
        sourceName: "Founder post",
      },
      {
        id: "nw-s3",
        daysAgo: 21,
        kind: "Product",
        text: "Published a write-up on bin-packing GPU requests.",
        source: "public",
        sourceName: "northwindlabs.test/blog",
      },
      {
        id: "nw-s4",
        daysAgo: 150,
        kind: "Funding",
        text: "Raised a 6.5M USD seed round led by Fieldstone Ventures.",
        source: "public",
        sourceName: "newsdesk.test",
      },
    ],
    sources: [
      {
        name: "northwindlabs.test/careers",
        usedFor: "Roles and stack",
        readDaysAgo: 3,
        state: "Read",
      },
      { name: "northwindlabs.test/team", usedFor: "People", readDaysAgo: 3, state: "Read" },
      { name: "newsdesk.test", usedFor: "Funding", readDaysAgo: 3, state: "Read" },
      {
        name: "Founder post on a professional network",
        usedFor: "Hiring post",
        readDaysAgo: 6,
        state: "From earlier run",
      },
      { name: "Employee reviews site", usedFor: "Culture", readDaysAgo: 3, state: "Failed" },
    ],
    peopleIds: ["james-okafor", "sara-bauer"],
    tags: ["AI infrastructure", "Go", "Remote EU", "Seed"],
    matched: ["Go", "Postgres", "Routing", "Kubernetes"],
    missing: ["Rust"],
    scoreParts: [
      {
        label: "Skills",
        value: 90,
        note: "Go, Postgres and Kubernetes all appear in the opening.",
      },
      { label: "Role", value: 88, note: "Senior backend, the level you work at." },
      { label: "Place", value: 100, note: "Remote EU." },
      { label: "Freshness", value: 95, note: "Opening read 3 days ago." },
      { label: "Your ratings", value: null, note: "You have not rated a similar company yet." },
    ],
  },
  {
    id: "ledgerline",
    name: "Ledgerline",
    domain: "ledgerline.test",
    oneLiner: "Usage metering and billing ledger for AI infrastructure companies.",
    city: "Berlin",
    size: "40 people",
    stage: "Series A",
    context: "job",
    score: 82,
    hiring: {
      level: "verified",
      detail: "Senior Backend Engineer, Metering, on their careers page",
    },
    inShort:
      "Ledgerline records every unit of usage an AI infrastructure company sells and turns it into invoices. The team is 40 people in Berlin with a remote option inside the EU. The stack is Go, Postgres and Kafka. They raised a Series A last year and list two backend openings. You match on Go, Postgres and Kafka; gRPC is the one requirement you do not show yet.",
    facts: [
      {
        label: "Founded",
        text: "2022, Berlin",
        source: "public",
        sourceUrl: "ledgerline.test/about",
        readDaysAgo: 5,
        confidence: "High",
      },
      {
        label: "People",
        text: "40 on the team page",
        source: "public",
        sourceUrl: "ledgerline.test/team",
        readDaysAgo: 5,
        confidence: "High",
      },
      {
        label: "People",
        text: "52 on a professional network profile",
        source: "public",
        sourceUrl: "network.test/company/ledgerline",
        readDaysAgo: 5,
        confidence: "Low",
      },
      {
        label: "Funding",
        text: "Series A, 14M USD",
        source: "public",
        sourceUrl: "newsdesk.test/ledgerline-series-a",
        readDaysAgo: 5,
        confidence: "Medium",
      },
      {
        label: "Backed by",
        text: "Harbour Capital, Tessel Fund",
        source: "public",
        sourceUrl: "newsdesk.test/ledgerline-series-a",
        readDaysAgo: 5,
        confidence: "Medium",
      },
      {
        label: "Stack",
        text: "Go, Postgres, Kafka, gRPC",
        source: "verified",
        sourceUrl: "ledgerline.test/careers/senior-backend",
        readDaysAgo: 5,
        confidence: "High",
      },
    ],
    reasons: [
      {
        text: "The metering role lists Go, Postgres and Kafka. You have used all three in production.",
        source: "verified",
        sourceUrl: "ledgerline.test/careers/senior-backend",
        readDaysAgo: 5,
      },
      {
        text: "You said you want AI infrastructure. Their customers are AI infrastructure companies.",
        source: "told",
      },
      {
        text: "Series A, within your seed to Series B range.",
        source: "public",
        sourceUrl: "newsdesk.test/ledgerline-series-a",
        readDaysAgo: 5,
      },
      {
        text: "Omar S. worked with the engineering manager, Maya Reyes, and is a strong warm path.",
        source: "connected",
      },
    ],
    mentions: [
      "Maya Reyes wrote about moving their ledger writes from batch to streaming. It is close to your Kafka work.",
      "Their changelog shows an invoice preview feature shipped last month.",
    ],
    roles: [
      {
        id: "lg-1",
        title: "Senior Backend Engineer, Metering",
        where: "Berlin or remote EU",
        postedDaysAgo: 5,
        evidence: "Careers page, read 5 days ago",
        fit: 84,
        evidenceKind: "careers",
      },
      {
        id: "lg-2",
        title: "Platform Engineer",
        where: "Berlin",
        postedDaysAgo: 12,
        evidence: "Careers page, read 5 days ago",
        fit: 76,
        evidenceKind: "careers",
      },
    ],
    product: {
      description:
        "A ledger service and billing API. Customers send usage events, Ledgerline rates them against a price book and produces invoices with an audit trail.",
      pricing: "Starts at 900 USD a month, usage tiers above 10M events.",
      customers: ["Modelhaus", "Tensorgrid", "Cloudlark"],
      challenge: {
        text: "Keeping invoices exact while event volume grows faster than the team.",
        source: "inferred",
        confidence: "Medium",
      },
    },
    similar: [
      {
        name: "Northwind Labs",
        why: "Sells to the same AI infrastructure buyers.",
        difference: "Scheduling, not billing.",
        companyId: "northwind-labs",
      },
      {
        name: "Vellum Systems",
        why: "Backend heavy and Series B.",
        difference: "Evaluation tooling.",
        companyId: "vellum-systems",
      },
    ],
    signals: [
      {
        id: "lg-s1",
        daysAgo: 5,
        kind: "Hiring",
        text: "Senior Backend Engineer, Metering listed on the careers page.",
        source: "verified",
        sourceName: "ledgerline.test/careers",
      },
      {
        id: "lg-s2",
        daysAgo: 9,
        kind: "People",
        text: "Maya Reyes became head of the metering team.",
        source: "public",
        sourceName: "Professional network",
      },
      {
        id: "lg-s3",
        daysAgo: 30,
        kind: "Product",
        text: "Shipped invoice previews.",
        source: "public",
        sourceName: "ledgerline.test/changelog",
      },
      {
        id: "lg-s4",
        daysAgo: 70,
        kind: "Funding",
        text: "Raised a 14M USD Series A. A funding round is context, not a hiring statement.",
        source: "public",
        sourceName: "newsdesk.test",
      },
      {
        id: "lg-s5",
        daysAgo: 45,
        kind: "Press",
        text: "Named in a list of billing tools for AI teams.",
        source: "public",
        sourceName: "stackweekly.test",
      },
    ],
    sources: [
      {
        name: "ledgerline.test/careers",
        usedFor: "Roles and stack",
        readDaysAgo: 5,
        state: "Read",
      },
      { name: "ledgerline.test/team", usedFor: "People", readDaysAgo: 5, state: "Read" },
      {
        name: "network.test/company/ledgerline",
        usedFor: "People count",
        readDaysAgo: 5,
        state: "Read",
      },
      {
        name: "newsdesk.test",
        usedFor: "Funding and press",
        readDaysAgo: 5,
        state: "From earlier run",
      },
      { name: "ledgerline.test/changelog", usedFor: "Product", readDaysAgo: 5, state: "Read" },
    ],
    peopleIds: ["maya-reyes", "tomas-keller", "sara-bauer"],
    tags: ["AI infrastructure", "Go", "Postgres", "Kafka", "Series A", "Berlin"],
    matched: ["Go", "Postgres", "Kafka"],
    missing: ["gRPC"],
    scoreParts: [
      { label: "Skills", value: 80, note: "Go, Postgres and Kafka match. gRPC is missing." },
      { label: "Role", value: 90, note: "Senior backend, the level you work at." },
      { label: "Place", value: 80, note: "Berlin, with a remote option inside the EU." },
      { label: "Freshness", value: 90, note: "Opening read 5 days ago." },
      { label: "Your ratings", value: null, note: "You have not rated a similar company yet." },
    ],
  },
  {
    id: "vellum-systems",
    name: "Vellum Systems",
    domain: "vellumsystems.test",
    oneLiner: "Evaluation pipelines that test model changes before they reach production.",
    city: "Lisbon",
    size: "65 people",
    stage: "Series B",
    context: "job",
    score: 71,
    hiring: { level: "verified", detail: "Backend Engineer, Eval Runtime, on their careers page" },
    inShort:
      "Vellum Systems runs test suites for machine learning models, so a team can see what a new model changes before it ships. 65 people, Lisbon based with remote hires across Europe. Series B closed 8 months ago. One backend role is open and fresh; an older SRE listing is more than 90 days old and is not recommended.",
    facts: [
      {
        label: "Founded",
        text: "2021, Lisbon",
        source: "public",
        sourceUrl: "vellumsystems.test/about",
        readDaysAgo: 9,
        confidence: "High",
      },
      {
        label: "People",
        text: "65 on the team page",
        source: "public",
        sourceUrl: "vellumsystems.test/team",
        readDaysAgo: 9,
        confidence: "High",
      },
      {
        label: "Funding",
        text: "Series B, 32M USD",
        source: "public",
        sourceUrl: "newsdesk.test/vellum-series-b",
        readDaysAgo: 9,
        confidence: "Medium",
      },
      {
        label: "Stack",
        text: "Python, Go, Postgres, Temporal",
        source: "verified",
        sourceUrl: "vellumsystems.test/careers/eval-runtime",
        readDaysAgo: 9,
        confidence: "High",
      },
    ],
    reasons: [
      {
        text: "The Eval Runtime role needs Go and Postgres, with some Python.",
        source: "verified",
        sourceUrl: "vellumsystems.test/careers/eval-runtime",
        readDaysAgo: 9,
      },
      {
        text: "Series B, the top of your stage range.",
        source: "public",
        sourceUrl: "newsdesk.test/vellum-series-b",
        readDaysAgo: 9,
      },
      {
        text: "Remote friendly in Europe.",
        source: "verified",
        sourceUrl: "vellumsystems.test/careers",
        readDaysAgo: 9,
      },
    ],
    mentions: [
      "Their engineering blog describes retrying long evaluation jobs, a problem close to your batch routing work.",
    ],
    roles: [
      {
        id: "vs-1",
        title: "Backend Engineer, Eval Runtime",
        where: "Remote Europe",
        postedDaysAgo: 9,
        evidence: "Careers page, read 9 days ago",
        fit: 74,
        evidenceKind: "careers",
      },
      {
        id: "vs-2",
        title: "Senior Site Reliability Engineer",
        where: "Lisbon",
        postedDaysAgo: 104,
        evidence: "Careers page, listed 104 days ago",
        fit: 58,
        evidenceKind: "careers",
      },
    ],
    product: {
      description:
        "A hosted service that replays recorded traffic against a candidate model and reports differences in quality, cost and latency.",
      pricing: "Team plan 1,200 USD a month. Enterprise on request.",
      customers: ["Atlas Search", "Pillar Legal", "Moss Mobility"],
      challenge: {
        text: "Running very long evaluation jobs reliably without raising cost.",
        source: "inferred",
        confidence: "Low",
      },
    },
    similar: [
      {
        name: "Northwind Labs",
        why: "Also an AI infrastructure company.",
        difference: "Sells scheduling at seed stage.",
        companyId: "northwind-labs",
      },
    ],
    signals: [
      {
        id: "vs-s1",
        daysAgo: 9,
        kind: "Hiring",
        text: "Backend Engineer, Eval Runtime listed on the careers page.",
        source: "verified",
        sourceName: "vellumsystems.test/careers",
      },
      {
        id: "vs-s2",
        daysAgo: 40,
        kind: "Product",
        text: "Launched replay for streaming models.",
        source: "public",
        sourceName: "vellumsystems.test/changelog",
      },
      {
        id: "vs-s3",
        daysAgo: 240,
        kind: "Funding",
        text: "Raised a 32M USD Series B.",
        source: "public",
        sourceName: "newsdesk.test",
      },
    ],
    sources: [
      {
        name: "vellumsystems.test/careers",
        usedFor: "Roles and stack",
        readDaysAgo: 9,
        state: "Read",
      },
      { name: "vellumsystems.test/team", usedFor: "People", readDaysAgo: 9, state: "Read" },
      { name: "newsdesk.test", usedFor: "Funding", readDaysAgo: 9, state: "From earlier run" },
    ],
    peopleIds: [],
    tags: ["AI infrastructure", "Go", "Series B", "Remote Europe"],
    matched: ["Go", "Postgres"],
    missing: ["Temporal", "Python at scale"],
    scoreParts: [
      { label: "Skills", value: 70, note: "Go and Postgres match. Temporal is missing." },
      { label: "Role", value: 75, note: "Mid to senior backend." },
      { label: "Place", value: 85, note: "Remote across Europe." },
      { label: "Freshness", value: 60, note: "Opening read 9 days ago." },
      { label: "Your ratings", value: null, note: "You have not rated a similar company yet." },
    ],
  },
  {
    id: "quarry",
    name: "Quarry",
    domain: "quarry.test",
    oneLiner: "A storage engine for embeddings and vector search.",
    city: "Warsaw",
    size: "18 people",
    stage: "Seed",
    context: "job",
    score: 64,
    hiring: { level: "signal", detail: "Raised a seed round, no opening found" },
    inShort:
      "Quarry builds a storage engine for embeddings. 18 people in Warsaw and remote. They announced a seed round 3 weeks ago. No opening was found on their careers page, so this is a possible signal only, not a hiring statement.",
    facts: [
      {
        label: "Founded",
        text: "2024, Warsaw",
        source: "public",
        sourceUrl: "quarry.test/about",
        readDaysAgo: 12,
        confidence: "High",
      },
      {
        label: "People",
        text: "18 on the team page",
        source: "public",
        sourceUrl: "quarry.test/team",
        readDaysAgo: 12,
        confidence: "Medium",
      },
      {
        label: "Funding",
        text: "Seed, 4M USD",
        source: "signal",
        sourceUrl: "newsdesk.test/quarry-seed",
        readDaysAgo: 12,
        confidence: "Medium",
      },
      {
        label: "Stack",
        text: "Rust, Go",
        source: "public",
        sourceUrl: "github.test/quarry-db",
        readDaysAgo: 12,
        confidence: "Medium",
      },
    ],
    reasons: [
      {
        text: "Infrastructure company at seed, which matches your goal.",
        source: "public",
        sourceUrl: "quarry.test/about",
        readDaysAgo: 12,
      },
      {
        text: "Your Postgres experience is relevant to storage engines, though they use Rust.",
        source: "inferred",
        confidence: "Low",
      },
    ],
    mentions: [
      "Their open source repository takes outside contributions, a way to get noticed before a role exists.",
    ],
    roles: [],
    product: {
      description:
        "An embedded storage engine and a hosted service for vector search with filters.",
      customers: ["Not named on their site"],
    },
    similar: [
      {
        name: "Northwind Labs",
        why: "Seed stage AI infrastructure.",
        difference: "Compute rather than storage.",
        companyId: "northwind-labs",
      },
    ],
    signals: [
      {
        id: "q-s1",
        daysAgo: 21,
        kind: "Funding",
        text: "Announced a 4M USD seed round. Funding is a possible signal, not an opening.",
        source: "signal",
        sourceName: "newsdesk.test",
      },
      {
        id: "q-s2",
        daysAgo: 35,
        kind: "Product",
        text: "Released version 0.8 of the open source engine.",
        source: "public",
        sourceName: "github.test/quarry-db",
      },
    ],
    sources: [
      { name: "quarry.test/careers", usedFor: "Roles", readDaysAgo: 12, state: "Read" },
      { name: "quarry.test/team", usedFor: "People", readDaysAgo: 12, state: "Read" },
      { name: "newsdesk.test", usedFor: "Funding", readDaysAgo: 12, state: "From earlier run" },
      {
        name: "github.test/quarry-db",
        usedFor: "Stack and activity",
        readDaysAgo: 12,
        state: "Read",
      },
    ],
    peopleIds: [],
    tags: ["AI infrastructure", "Rust", "Seed", "Remote"],
    matched: ["Postgres", "Go"],
    missing: ["Rust"],
    scoreParts: [
      { label: "Skills", value: 55, note: "Go matches. Rust is missing." },
      { label: "Role", value: null, note: "No opening to compare." },
      { label: "Place", value: 80, note: "Remote." },
      { label: "Freshness", value: 50, note: "Read 12 days ago." },
      { label: "Your ratings", value: null, note: "You have not rated a similar company yet." },
    ],
  },
  {
    id: "halden-ai",
    name: "Halden AI",
    domain: "halden.test",
    oneLiner: "Computer vision for factory quality control.",
    city: "Munich",
    size: "120 people",
    stage: "Series C",
    context: "job",
    score: 52,
    hiring: { level: "verified", detail: "Backend Engineer, Edge, onsite in Munich" },
    inShort:
      "Halden AI sells cameras and software that catch defects on factory lines. 120 people, Series C. The one backend opening is onsite in Munich, which does not match remote EU, and the stage is later than you chose.",
    facts: [
      {
        label: "Founded",
        text: "2019, Munich",
        source: "public",
        sourceUrl: "halden.test/about",
        readDaysAgo: 20,
        confidence: "High",
      },
      {
        label: "People",
        text: "120 on the team page",
        source: "public",
        sourceUrl: "halden.test/team",
        readDaysAgo: 20,
        confidence: "Medium",
      },
      {
        label: "Funding",
        text: "Series C, 60M USD",
        source: "public",
        sourceUrl: "newsdesk.test/halden-series-c",
        readDaysAgo: 20,
        confidence: "Medium",
      },
      {
        label: "Stack",
        text: "C++, Python, Go",
        source: "verified",
        sourceUrl: "halden.test/careers/backend-edge",
        readDaysAgo: 20,
        confidence: "High",
      },
    ],
    reasons: [
      {
        text: "Backend role that uses Go.",
        source: "verified",
        sourceUrl: "halden.test/careers/backend-edge",
        readDaysAgo: 20,
      },
      {
        text: "Onsite only, and Series C. Both are outside what you asked for.",
        source: "told",
      },
    ],
    mentions: [
      "They describe their edge fleet update system in a talk. It is the part of the job closest to your work.",
    ],
    roles: [
      {
        id: "ha-1",
        title: "Backend Engineer, Edge",
        where: "Munich, onsite",
        postedDaysAgo: 20,
        evidence: "Careers page, read 20 days ago",
        fit: 55,
        evidenceKind: "careers",
      },
    ],
    product: {
      description:
        "Industrial cameras plus a defect detection service, with an edge agent that runs on the factory floor.",
      customers: ["Brauwerk", "Alpenform"],
    },
    similar: [],
    signals: [
      {
        id: "ha-s1",
        daysAgo: 20,
        kind: "Hiring",
        text: "Backend Engineer, Edge listed on the careers page.",
        source: "verified",
        sourceName: "halden.test/careers",
      },
      {
        id: "ha-s2",
        daysAgo: 160,
        kind: "Funding",
        text: "Raised a 60M USD Series C.",
        source: "public",
        sourceName: "newsdesk.test",
      },
    ],
    sources: [
      { name: "halden.test/careers", usedFor: "Roles and stack", readDaysAgo: 20, state: "Read" },
      { name: "halden.test/team", usedFor: "People", readDaysAgo: 20, state: "Read" },
      { name: "newsdesk.test", usedFor: "Funding", readDaysAgo: 20, state: "From earlier run" },
    ],
    peopleIds: [],
    tags: ["Computer vision", "Go", "Series C", "Onsite"],
    matched: ["Go"],
    missing: ["C++", "Remote"],
    scoreParts: [
      { label: "Skills", value: 50, note: "Go matches. C++ is missing." },
      { label: "Role", value: 65, note: "Backend, edge focused." },
      { label: "Place", value: 20, note: "Onsite in Munich, you want remote EU." },
      { label: "Freshness", value: 60, note: "Opening read 20 days ago." },
      { label: "Your ratings", value: null, note: "You have not rated a similar company yet." },
    ],
  },
];

export const jobseekerPeople: Person[] = [
  {
    id: "maya-reyes",
    name: "Maya Reyes",
    headline: "Engineering manager, metering, at Ledgerline",
    kind: "Hiring",
    relation: "Manager",
    companyId: "ledgerline",
    companyName: "Ledgerline",
    city: "Berlin",
    why: [
      {
        text: "She manages the team that owns the Senior Backend Engineer opening you fit.",
        source: "verified",
        sourceUrl: "ledgerline.test/careers/senior-backend",
        readDaysAgo: 5,
      },
      {
        text: "She wrote about moving ledger writes from batch to streaming. You built a Kafka pipeline for route batches.",
        source: "public",
        sourceUrl: "ledgerline.test/blog/streaming-ledger",
        readDaysAgo: 5,
      },
    ],
    talksAbout: [
      { daysAgo: 14, text: "Moving ledger writes from batch to streaming.", source: "public" },
      { daysAgo: 40, text: "Hiring engineers who can own a service end to end.", source: "public" },
    ],
    warmPaths: [
      {
        viaName: "Omar S.",
        strength: "Strong",
        reason:
          "Omar worked with Maya for two years at a logistics company and you worked with Omar at Green Logistics.",
        source: "connected",
      },
    ],
    email: {
      address: "maya.reyes@ledgerline.test",
      trust: "Verified",
      provider: "Hunter",
      readDaysAgo: 2,
    },
    goals: ["Hire backend engineers"],
  },
  {
    id: "tomas-keller",
    name: "Tomas Keller",
    headline: "Staff engineer at Ledgerline",
    kind: "Peer",
    relation: "Peer",
    companyId: "ledgerline",
    companyName: "Ledgerline",
    city: "Berlin",
    why: [
      {
        text: "He maintains their open source Kafka client, which you have used.",
        source: "public",
        sourceUrl: "github.test/ledgerline/kafka-meter",
        readDaysAgo: 5,
      },
      {
        text: "He gave a talk on exact invoices under retries, a problem in your last project.",
        source: "public",
        sourceUrl: "talks.test/tkeller",
        readDaysAgo: 5,
      },
    ],
    talksAbout: [{ daysAgo: 25, text: "Exact once invoicing under retries.", source: "public" }],
    warmPaths: [],
  },
  {
    id: "sara-bauer",
    name: "Sara Bauer",
    headline: "Talent partner at Ledgerline and Northwind Labs",
    kind: "Hiring",
    relation: "Recruiter",
    companyId: "ledgerline",
    companyName: "Ledgerline",
    city: "Berlin",
    why: [
      {
        text: "She posts the engineering openings you fit and says she replies to every note.",
        source: "public",
        sourceUrl: "network.test/sbauer",
        readDaysAgo: 5,
      },
    ],
    talksAbout: [
      { daysAgo: 6, text: "Openings for backend engineers in the EU.", source: "public" },
    ],
    warmPaths: [],
    email: {
      address: "sara.bauer@ledgerline.test",
      trust: "Likely",
      provider: "Hunter",
      readDaysAgo: 4,
    },
  },
  {
    id: "james-okafor",
    name: "James Okafor",
    headline: "Founder and CEO at Northwind Labs",
    kind: "Founder",
    relation: "Founder",
    companyId: "northwind-labs",
    companyName: "Northwind Labs",
    city: "Amsterdam",
    why: [
      {
        text: "He posted that they are hiring a platform lead and wrote that he reads every candidate note.",
        source: "public",
        sourceUrl: "network.test/jokafor",
        readDaysAgo: 6,
      },
      {
        text: "He spent four years on routing at a delivery company, close to your background.",
        source: "public",
        sourceUrl: "northwindlabs.test/about",
        readDaysAgo: 3,
      },
    ],
    talksAbout: [
      { daysAgo: 6, text: "Hiring a platform lead.", source: "public" },
      { daysAgo: 21, text: "Bin-packing GPU requests.", source: "public" },
    ],
    warmPaths: [],
  },
  {
    id: "omar-s",
    name: "Omar S.",
    headline: "Engineer, former colleague at Green Logistics",
    kind: "You know them",
    relation: "Former colleague",
    companyName: "Green Logistics",
    city: "Lahore",
    why: [
      {
        text: "You worked together for two years, and he worked with Maya Reyes before.",
        source: "told",
      },
    ],
    talksAbout: [],
    warmPaths: [
      {
        viaName: "Maya Reyes",
        strength: "Strong",
        reason: "Omar worked on the same team as Maya at a logistics company.",
        source: "connected",
      },
    ],
  },
];

export const OPPORTUNITIES_LEFT_OUT: { name: string; why: string }[] = [
  {
    name: "Halden AI",
    why: "Onsite in Munich and Series C. You asked for remote EU and seed to Series B.",
  },
  { name: "Quarry", why: "No opening was found. A funding round is not shown as hiring." },
  {
    name: "Vellum Systems, Senior Site Reliability Engineer",
    why: "Listed 104 days ago. Roles over 90 days old are not recommended.",
  },
];

export interface TailorRequirement {
  req: string;
  you: "Strong" | "Some" | "Missing";
  evidence: string;
  source: ProvenanceKind;
}
export interface TailorChange {
  id: string;
  where: string;
  before: string;
  after: string;
}
export interface TailorData {
  role: string;
  requirements: TailorRequirement[];
  changes: TailorChange[];
}

export const TAILOR: Record<string, TailorData> = {
  ledgerline: {
    role: "Senior Backend Engineer, Metering",
    requirements: [
      {
        req: "Go in production",
        you: "Strong",
        evidence: "4 years of Go at Green Logistics, routing service.",
        source: "told",
      },
      {
        req: "Postgres",
        you: "Strong",
        evidence: "Owned the dispatch database, 2 TB, at Green Logistics.",
        source: "told",
      },
      {
        req: "Kafka or event streaming",
        you: "Some",
        evidence: "Built a route batch pipeline on Kafka, 6 months.",
        source: "told",
      },
      {
        req: "gRPC services",
        you: "Missing",
        evidence: "Not on your resume. Their stack lists gRPC.",
        source: "verified",
      },
      {
        req: "Exact accounting or billing logic",
        you: "Some",
        evidence: "Built driver payout calculations with reconciliation.",
        source: "told",
      },
    ],
    changes: [
      {
        id: "lg-c1",
        where: "Summary",
        before: "Backend engineer with 4 years of experience in logistics software.",
        after:
          "Backend engineer with 4 years of Go and Postgres, building systems that must be exactly right: routing and payout calculations.",
      },
      {
        id: "lg-c2",
        where: "Green Logistics, second bullet",
        before: "Built a pipeline to batch routes.",
        after:
          "Built a Kafka pipeline that batches 120,000 routes a day, with replay after failures.",
      },
      {
        id: "lg-c3",
        where: "Skills",
        before: "Go, Postgres, Docker",
        after: "Go, Postgres, Kafka, Docker, reconciliation and payout logic",
      },
    ],
  },
  "northwind-labs": {
    role: "Senior Backend Engineer, Scheduler",
    requirements: [
      {
        req: "Go in production",
        you: "Strong",
        evidence: "4 years of Go at Green Logistics.",
        source: "told",
      },
      {
        req: "Scheduling or queueing systems",
        you: "Strong",
        evidence: "Routing and batch queue for 900 vehicles.",
        source: "told",
      },
      {
        req: "Kubernetes",
        you: "Some",
        evidence: "Deployed services on Kubernetes, 1 year.",
        source: "told",
      },
      {
        req: "Rust",
        you: "Missing",
        evidence: "Listed as a plus, not on your resume.",
        source: "verified",
      },
    ],
    changes: [
      {
        id: "nw-c1",
        where: "Summary",
        before: "Backend engineer with 4 years of experience in logistics software.",
        after:
          "Backend engineer who has spent 4 years on routing and batch scheduling in Go, now looking at AI infrastructure.",
      },
      {
        id: "nw-c2",
        where: "Green Logistics, first bullet",
        before: "Improved the dispatch queue.",
        after:
          "Rebuilt the dispatch queue so 900 vehicles are placed in under 2 seconds, down from 11.",
      },
    ],
  },
};

export interface PrepStory {
  id: string;
  title: string;
  why: string;
}
export interface PrepData {
  care: Sourced[];
  personNote: string;
  personId?: string;
  stories: PrepStory[];
  questions: string[];
}

export const PREP: Record<string, PrepData> = {
  ledgerline: {
    care: [
      {
        text: "Invoices that are exact when events are replayed or arrive late.",
        source: "public",
        sourceUrl: "ledgerline.test/blog/streaming-ledger",
        readDaysAgo: 5,
      },
      {
        text: "Engineers who own a service end to end, including on call.",
        source: "verified",
        sourceUrl: "ledgerline.test/careers/senior-backend",
        readDaysAgo: 5,
      },
      {
        text: "Moving ledger writes from batch to streaming.",
        source: "public",
        sourceUrl: "ledgerline.test/blog/streaming-ledger",
        readDaysAgo: 5,
      },
    ],
    personNote:
      "Maya Reyes manages metering. She wrote about the move to streaming and said her team values clear written design notes.",
    personId: "maya-reyes",
    stories: [
      {
        id: "s1",
        title: "The Kafka route pipeline that replayed after a failure",
        why: "Closest to their streaming move and to exactness under retries.",
      },
      {
        id: "s2",
        title: "Driver payout reconciliation",
        why: "Shows you care about money being exactly right.",
      },
      {
        id: "s3",
        title: "Cutting dispatch queue time from 11 to 2 seconds",
        why: "A clear number and a story about ownership.",
      },
    ],
    questions: [
      "How do you check that an invoice is exact after a late event arrives?",
      "What does the first 90 days look like for the metering team?",
      "How is on call shared, and how often does a page happen?",
      "Which part of the gRPC services would I touch first?",
    ],
  },
  "northwind-labs": {
    care: [
      {
        text: "Fast placement decisions as the number of cloud regions grows.",
        source: "public",
        sourceUrl: "northwindlabs.test/blog",
        readDaysAgo: 3,
      },
      {
        text: "Engineers who talk to customers directly.",
        source: "verified",
        sourceUrl: "northwindlabs.test/careers/senior-backend",
        readDaysAgo: 3,
      },
    ],
    personNote:
      "James Okafor is the founder and answers candidate notes himself. He worked on routing at a delivery company.",
    personId: "james-okafor",
    stories: [
      {
        id: "s1",
        title: "Rebuilding the dispatch queue",
        why: "Direct match to scheduling and placement.",
      },
      {
        id: "s2",
        title: "Moving services onto Kubernetes",
        why: "Shows you can run what you build.",
      },
    ],
    questions: [
      "How do you decide which cloud gets a request when prices change?",
      "What would a good first project be for this role?",
      "How do you split time between customers and the scheduler?",
    ],
  },
};
