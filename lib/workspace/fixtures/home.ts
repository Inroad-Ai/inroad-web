import type { JourneyKey, ProvenanceKind } from "../types";

export interface HomeRow {
  title: string;
  why: string;
  source: ProvenanceKind;
  href: string;
  cta: string;
}

export interface HomeSide {
  title: string;
  lines: string[];
  href: string;
  cta: string;
}

export interface ActivityRow {
  daysAgo: number;
  what: string;
  source: ProvenanceKind;
  sourceName: string;
}

export const HOME_ROWS: Record<JourneyKey, HomeRow[]> = {
  job_seeker: [
    {
      title: "Northwind Labs posted a Senior Backend Engineer role",
      why: "Matches your Go and routing background. Posted 3 days ago on their careers page.",
      source: "public",
      href: "/companies/northwind-labs",
      cta: "Open company",
    },
    {
      title: "Maya Reyes, engineering lead at Northwind Labs, wrote about routing at scale",
      why: "You and Maya both worked on fleet routing. A short note referencing her post is a good opener.",
      source: "public",
      href: "/messages/new?person=maya-reyes",
      cta: "Write to Maya",
    },
    {
      title: "Ledgerline raised a seed round",
      why: "Funding is a growth signal, not a hiring statement. Check their team page before reaching out.",
      source: "signal",
      href: "/companies/ledgerline",
      cta: "See signals",
    },
  ],
  founder: [
    {
      title: "Saeed Dental has no online booking",
      why: "Their site lists a phone number only. A good first conversation about scheduling.",
      source: "public",
      href: "/companies?segment=dental",
      cta: "Open Dental",
    },
    {
      title: "ClinicFlow changed its pricing page",
      why: "Starter plan dropped from 59 to 49 per month. Read on their pricing page 2 days ago.",
      source: "public",
      href: "/companies/competitors",
      cta: "See competitors",
    },
    {
      title: "Sana K. is looking for a product-minded co-founder",
      why: "She posted about a clinic operations tool in your city. Worth a short intro.",
      source: "public",
      href: "/contacts?tab=founders",
      cta: "See founders",
    },
  ],
  explore: [
    {
      title: "FerroCell opened a pilot with a grid operator",
      why: "A new pilot in grid storage, one of your industries. Read on their news page.",
      source: "public",
      href: "/explore/climate-tech/grid-storage",
      cta: "Open problem",
    },
    {
      title: "Dr. Amira H. published on long-duration storage",
      why: "She is cited by three of the companies you saved.",
      source: "public",
      href: "/people",
      cta: "See people",
    },
    {
      title: "Three companies from your saved list changed this week",
      why: "SaltGrid, Rebatt and GridMind each posted updates.",
      source: "public",
      href: "/saved",
      cta: "Open saved",
    },
  ],
  meet_people: [
    {
      title: "Marco S. and you both mentor early founders",
      why: "He asked about mentoring in a post last week. You have a strong shared path through Priya T.",
      source: "inferred",
      href: "/contacts",
      cta: "See suggestion",
    },
    {
      title: "An introduction request is waiting",
      why: "Someone asked whether you can meet a person who fits your goal.",
      source: "told",
      href: "/contacts/requests",
      cta: "See requests",
    },
    {
      title: "Keep in touch with Kim Park",
      why: "You last spoke 5 weeks ago.",
      source: "told",
      href: "/contacts/keep-in-touch",
      cta: "Open",
    },
  ],
};

export const HOME_SIDE: Record<JourneyKey, HomeSide> = {
  job_seeker: {
    title: "Ready for review",
    lines: ["Nothing is waiting for your approval."],
    href: "/messages/review",
    cta: "Open review",
  },
  founder: {
    title: "Customer discovery",
    lines: ["4 segments tracked", "2 competitors watched"],
    href: "/research?view=market",
    cta: "Open market view",
  },
  explore: {
    title: "Saved",
    lines: ["Nothing saved yet."],
    href: "/saved",
    cta: "Open saved",
  },
  meet_people: {
    title: "Waiting for you",
    lines: ["1 introduction request"],
    href: "/contacts/requests",
    cta: "Open requests",
  },
};

export const HOME_ACTIVITY: Record<JourneyKey, ActivityRow[]> = {
  job_seeker: [
    {
      daysAgo: 0,
      what: "Read the Northwind Labs careers page",
      source: "public",
      sourceName: "northwindlabs.test",
    },
    {
      daysAgo: 2,
      what: "Found a new role at Ledgerline",
      source: "public",
      sourceName: "ledgerline.test",
    },
    {
      daysAgo: 5,
      what: "Matched your profile to 5 companies",
      source: "inferred",
      sourceName: "InRoad",
    },
  ],
  founder: [
    {
      daysAgo: 1,
      what: "Read ClinicFlow pricing",
      source: "public",
      sourceName: "clinicflow.test",
    },
    {
      daysAgo: 3,
      what: "Listed 5 clinics in Dubai",
      source: "public",
      sourceName: "Public directories",
    },
    { daysAgo: 6, what: "Saved your product description", source: "told", sourceName: "You" },
  ],
  explore: [
    { daysAgo: 1, what: "Read FerroCell news", source: "public", sourceName: "ferrocell.test" },
    {
      daysAgo: 4,
      what: "Added grid storage to your industries",
      source: "told",
      sourceName: "You",
    },
  ],
  meet_people: [
    {
      daysAgo: 2,
      what: "Found 3 people who fit your goal",
      source: "inferred",
      sourceName: "InRoad",
    },
    {
      daysAgo: 6,
      what: "You offered to help with introductions",
      source: "told",
      sourceName: "You",
    },
  ],
};
