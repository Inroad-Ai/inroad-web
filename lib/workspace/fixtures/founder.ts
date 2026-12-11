import type { Company, Fact, Person, ProvenanceKind, Signal, Sourced } from "../types";

const s = (
  text: string,
  source: ProvenanceKind,
  readDaysAgo?: number,
  confidence?: Sourced["confidence"],
  sourceUrl?: string,
): Sourced => ({ text, source, readDaysAgo, confidence, sourceUrl });

const f = (
  label: string,
  text: string,
  source: ProvenanceKind,
  readDaysAgo?: number,
  confidence?: Sourced["confidence"],
): Fact => ({ label, ...s(text, source, readDaysAgo, confidence) });

/* ---------------------------------------------------------------- keys */

export const PRODUCT_KEY = "fd:product";
export const STATUS_KEY = "fd:clinicStatus";
export const CHANGES_KEY = "fd:changes";
export const WATCH_KEY = "fd:watchAll";
export const PROJECT_KEY = "fd:project:p-1";
export const COMPETITORS_KEY = "fd:extraCompetitors";

/* ------------------------------------------------------------ segments */

export interface Segment {
  id: string;
  name: string;
  count: number;
  source: ProvenanceKind;
  sourceName: string;
  readDaysAgo: number;
}

export const SEGMENTS: Segment[] = [
  {
    id: "dental",
    name: "Dental",
    count: 412,
    source: "public",
    sourceName: "Dubai Health Authority facility list",
    readDaysAgo: 3,
  },
  {
    id: "physiotherapy",
    name: "Physiotherapy",
    count: 198,
    source: "public",
    sourceName: "Public directories",
    readDaysAgo: 3,
  },
  {
    id: "dermatology",
    name: "Dermatology",
    count: 256,
    source: "public",
    sourceName: "Public directories",
    readDaysAgo: 4,
  },
  {
    id: "general",
    name: "General",
    count: 331,
    source: "public",
    sourceName: "Dubai Health Authority facility list",
    readDaysAgo: 3,
  },
];

/* ------------------------------------------------------------- product */

export interface ProductRow {
  id: "does" | "pays" | "price" | "claim" | "proof";
  label: string;
  value: string;
  source: ProvenanceKind;
  readDaysAgo: number;
}

export interface ProductSegment {
  id: string;
  name: string;
  reason: string;
  checked: boolean;
}

export interface ProductState {
  url: string;
  rows: ProductRow[];
  segments: ProductSegment[];
  cities: string;
  language: string;
  confirmed: boolean;
}

export const PRODUCT_INITIAL: ProductState = {
  url: "https://slotwise.test",
  rows: [
    {
      id: "does",
      label: "What it does",
      value:
        "Online booking and automatic appointment reminders for private clinics, set up in one afternoon.",
      source: "public",
      readDaysAgo: 6,
    },
    {
      id: "pays",
      label: "Who pays",
      value: "The clinic owner or practice manager, per clinic, per month.",
      source: "inferred",
      readDaysAgo: 6,
    },
    {
      id: "price",
      label: "Price",
      value: "AED 149 per month per clinic, 14 day trial.",
      source: "public",
      readDaysAgo: 6,
    },
    {
      id: "claim",
      label: "Strongest claim",
      value: "Cuts no-shows with Arabic and English reminders sent on WhatsApp.",
      source: "public",
      readDaysAgo: 6,
    },
    {
      id: "proof",
      label: "Proof",
      value: "No customer logos or case studies found",
      source: "unknown",
      readDaysAgo: 6,
    },
  ],
  segments: [
    {
      id: "dental",
      name: "Dental",
      reason:
        "Appointments are short and repeat often, and 3 of the 5 clinics we read have no online booking.",
      checked: true,
    },
    {
      id: "physiotherapy",
      name: "Physiotherapy",
      reason:
        "Courses of 6 to 10 visits make reminders valuable, but fewer clinics list a manager.",
      checked: false,
    },
    {
      id: "dermatology",
      name: "Dermatology",
      reason: "Many clinics already use a booking widget from a chain, so switching is harder.",
      checked: false,
    },
    {
      id: "general",
      name: "General",
      reason:
        "Largest mix of sizes, but the buyer is often a hospital group rather than the clinic.",
      checked: false,
    },
  ],
  cities: "Dubai, Abu Dhabi",
  language: "Arabic and English",
  confirmed: false,
};

/* ----------------------------------------------------- clinic statuses */

export type ClinicStatus = "Researched" | "Draft ready" | "Replied" | "Find buyer";

export const STATUS_INITIAL: Record<string, ClinicStatus> = {
  "saeed-dental": "Replied",
  "marina-smile": "Draft ready",
  "jumeirah-family-dental": "Researched",
  "al-barsha-dental-care": "Find buyer",
  "palm-ortho": "Researched",
};

export interface ClinicMeta {
  segment: string;
  buyerId: string | null;
  buyerName: string;
  signals: Sourced[];
  whyNow: Sourced;
}

export const CLINIC_META: Record<string, ClinicMeta> = {
  "saeed-dental": {
    segment: "dental",
    buyerId: "dr-hana-saeed",
    buyerName: "Dr. Hana Saeed",
    signals: [s("No online booking, phone number only", "public", 4, "High")],
    whyNow: s(
      "Booking page missing and 3 recent reviews mention long phone waits.",
      "public",
      4,
      "High",
    ),
  },
  "marina-smile": {
    segment: "dental",
    buyerId: "rami-a",
    buyerName: "Rami A.",
    signals: [s("Posted that they are hiring a receptionist", "signal", 5, "Medium")],
    whyNow: s(
      "Hiring front desk staff suggests the phone is the bottleneck.",
      "inferred",
      5,
      "Medium",
    ),
  },
  "jumeirah-family-dental": {
    segment: "dental",
    buyerId: "lina-n",
    buyerName: "Lina N.",
    signals: [s("Booking form is a contact form that emails the clinic", "public", 4, "High")],
    whyNow: s(
      "Reviews mention no reminder before visits and two missed appointments.",
      "public",
      4,
      "Medium",
    ),
  },
  "al-barsha-dental-care": {
    segment: "dental",
    buyerId: null,
    buyerName: "Buyer not found",
    signals: [s("Third party booking widget from a chain portal", "public", 6, "Medium")],
    whyNow: s(
      "Possible signal: clinic is listed on a chain portal that charges per booking.",
      "signal",
      6,
      "Low",
    ),
  },
  "palm-ortho": {
    segment: "dental",
    buyerId: "dr-karim-o",
    buyerName: "Dr. Karim O.",
    signals: [s("Growth signal: opened a second branch this quarter", "signal", 5, "Medium")],
    whyNow: s(
      "A second branch doubles scheduling work for one small team.",
      "inferred",
      5,
      "Medium",
    ),
  },
};

export const CLINIC_IDS = Object.keys(CLINIC_META);

/* ---------------------------------------------------------- companies */

function clinic(o: {
  id: string;
  name: string;
  domain: string;
  oneLiner: string;
  city: string;
  size: string;
  score: number;
  hiring: Company["hiring"];
  inShort: string;
  facts: Fact[];
  reasons: Sourced[];
  mentions: string[];
  product: Company["product"];
  signals: Signal[];
  peopleIds: string[];
  tags: string[];
}): Company {
  return {
    ...o,
    context: "customer",
    roles: [],
    similar: [],
    sources: [
      { name: o.domain, usedFor: "Site and team", readDaysAgo: 4, state: "Read" },
      { name: "Google Maps listing", usedFor: "Reviews and hours", readDaysAgo: 4, state: "Read" },
      {
        name: "Dubai Health Authority facility list",
        usedFor: "Licence and size",
        readDaysAgo: 3,
        state: "Read",
      },
    ],
  };
}

const clinics: Company[] = [
  clinic({
    id: "saeed-dental",
    name: "Saeed Dental",
    domain: "saeeddental.test",
    oneLiner: "Family dental clinic in Al Wasl with six chairs.",
    city: "Dubai",
    size: "18 people",
    score: 88,
    hiring: { level: "unknown" },
    inShort:
      "A six chair family clinic run by Dr. Hana Saeed. Patients book by phone only, and the owner replied to our first note asking how reminders work in Arabic.",
    facts: [
      f("Clinic type", "General and family dentistry", "public", 4, "High"),
      f("Chairs", "6", "public", 4, "High"),
      f("Booking", "Phone number only, no online form", "public", 4, "High"),
      f("Languages", "Arabic, English, Urdu", "public", 4, "High"),
      f("Owner", "Dr. Hana Saeed", "verified", 4, "High"),
    ],
    reasons: [
      s("Phone is the only way to book, which is what Slotwise replaces.", "public", 4, "High"),
      s("Dr. Saeed replied and asked about Arabic reminders.", "told", 1, "High"),
    ],
    mentions: [
      "Three reviews mention waiting on the phone",
      "Her clinic opened late hours on Thursdays",
    ],
    product: {
      description: "Family dentistry, orthodontic checks and whitening.",
      pricing: "Unknown",
      customers: [],
      challenge: s("Missed calls during peak hours", "inferred", 4, "Medium"),
    },
    signals: [
      {
        id: "sd-1",
        daysAgo: 4,
        kind: "Product",
        text: "Website still lists a phone number as the only way to book.",
        source: "public",
        sourceName: "saeeddental.test",
      },
      {
        id: "sd-2",
        daysAgo: 12,
        kind: "Press",
        text: "Reviewer on Google Maps: waited 25 minutes to get through by phone.",
        source: "public",
        sourceName: "Google Maps",
      },
    ],
    peopleIds: ["dr-hana-saeed"],
    tags: ["Dental", "Dubai", "No online booking"],
  }),
  clinic({
    id: "marina-smile",
    name: "Marina Smile",
    domain: "marinasmile.test",
    oneLiner: "Cosmetic and general dental clinic in Dubai Marina.",
    city: "Dubai",
    size: "25 people",
    score: 81,
    hiring: { level: "post", detail: "Receptionist, posted on Instagram 5 days ago" },
    inShort:
      "A Marina clinic with 8 chairs and a busy front desk. They posted that they are hiring a receptionist. A draft to Rami A. is ready for your review.",
    facts: [
      f("Clinic type", "Cosmetic and general dentistry", "public", 5, "High"),
      f("Chairs", "8", "public", 5, "Medium"),
      f("Booking", "WhatsApp number on the site", "public", 5, "High"),
      f("Practice manager", "Rami A.", "public", 5, "Medium"),
    ],
    reasons: [
      s(
        "Bookings run through one WhatsApp number, which is hard to reconcile.",
        "public",
        5,
        "High",
      ),
      s("Posted that they are hiring a receptionist.", "signal", 5, "Medium"),
    ],
    mentions: ["Their Instagram shows a new Marina branch fit-out"],
    product: {
      description: "Veneers, whitening and general dental care.",
      pricing: "Unknown",
      customers: [],
      challenge: s("A single WhatsApp line for all bookings", "inferred", 5, "Medium"),
    },
    signals: [
      {
        id: "ms-1",
        daysAgo: 5,
        kind: "Hiring",
        text: "Posted on Instagram that they are hiring a receptionist.",
        source: "signal",
        sourceName: "Instagram",
      },
    ],
    peopleIds: ["rami-a"],
    tags: ["Dental", "Dubai", "WhatsApp booking"],
  }),
  clinic({
    id: "jumeirah-family-dental",
    name: "Jumeirah Family Dental",
    domain: "jumeirahfamilydental.test",
    oneLiner: "Neighbourhood dental clinic on Jumeirah 1.",
    city: "Dubai",
    size: "12 people",
    score: 74,
    hiring: { level: "unknown" },
    inShort:
      "A four chair clinic that books through a contact form. Lina N. manages the front desk. Researched, no message yet.",
    facts: [
      f("Clinic type", "Family dentistry", "public", 4, "High"),
      f("Chairs", "4", "public", 4, "Medium"),
      f("Booking", "Contact form that emails the clinic", "public", 4, "High"),
      f("Front desk lead", "Lina N.", "public", 4, "Medium"),
    ],
    reasons: [s("The contact form means no confirmed slot for the patient.", "public", 4, "High")],
    mentions: ["Two reviews mention a missed appointment"],
    product: {
      description: "Family dentistry, hygiene visits and children's care.",
      pricing: "Unknown",
      customers: [],
      challenge: s("No reminder before visits", "inferred", 4, "Medium"),
    },
    signals: [
      {
        id: "jf-1",
        daysAgo: 4,
        kind: "Product",
        text: "Booking page is a contact form with no available times.",
        source: "public",
        sourceName: "jumeirahfamilydental.test",
      },
    ],
    peopleIds: ["lina-n"],
    tags: ["Dental", "Dubai"],
  }),
  clinic({
    id: "al-barsha-dental-care",
    name: "Al Barsha Dental Care",
    domain: "albarshadental.test",
    oneLiner: "Dental clinic in Al Barsha listed on a chain portal.",
    city: "Dubai",
    size: "Unknown",
    score: 58,
    hiring: { level: "unknown" },
    inShort:
      "We found the clinic but not who decides on software. The site lists no manager and the owner is not named. Find a buyer before writing.",
    facts: [
      f("Clinic type", "General dentistry", "public", 6, "Medium"),
      f("Booking", "Third party portal widget", "public", 6, "Medium"),
      f("Buyer", "Unknown", "unknown"),
    ],
    reasons: [s("Bookings come through a portal that charges per booking.", "public", 6, "Medium")],
    mentions: [],
    product: {
      description: "General and emergency dentistry.",
      pricing: "Unknown",
      customers: [],
    },
    signals: [
      {
        id: "ab-1",
        daysAgo: 6,
        kind: "Product",
        text: "Booking runs through a chain portal widget.",
        source: "public",
        sourceName: "albarshadental.test",
      },
    ],
    peopleIds: [],
    tags: ["Dental", "Dubai", "Buyer not found"],
  }),
  clinic({
    id: "palm-ortho",
    name: "Palm Ortho",
    domain: "palmortho.test",
    oneLiner: "Orthodontics clinic on Palm Jumeirah.",
    city: "Dubai",
    size: "15 people",
    score: 79,
    hiring: { level: "growth", detail: "Opened a second branch" },
    inShort:
      "An orthodontics practice led by Dr. Karim O. with a second branch opening. Long treatment plans mean many repeat visits that need reminders.",
    facts: [
      f("Clinic type", "Orthodontics", "public", 5, "High"),
      f("Branches", "2 (second opened this quarter)", "public", 5, "Medium"),
      f("Booking", "Phone and an email address", "public", 5, "High"),
      f("Owner", "Dr. Karim O.", "verified", 5, "High"),
    ],
    reasons: [
      s("Treatment plans run 12 to 24 months, so reminders matter.", "inferred", 5, "Medium"),
      s("A second branch doubles the scheduling work.", "signal", 5, "Medium"),
    ],
    mentions: ["A Palm Ortho post announced the new branch"],
    product: {
      description: "Braces, clear aligners and retainers.",
      pricing: "Unknown",
      customers: [],
      challenge: s("Coordinating two branches from one phone line", "inferred", 5, "Low"),
    },
    signals: [
      {
        id: "po-1",
        daysAgo: 5,
        kind: "Press",
        text: "Announced a second branch on their Instagram.",
        source: "signal",
        sourceName: "Instagram",
      },
    ],
    peopleIds: ["dr-karim-o"],
    tags: ["Dental", "Orthodontics", "Dubai"],
  }),
];

/* --------------------------------------------------------- competitors */

const competitors: Company[] = [
  {
    id: "clinicflow",
    name: "ClinicFlow",
    domain: "clinicflow.test",
    oneLiner: "Appointment booking and SMS reminders for clinics in the Gulf.",
    city: "Dubai",
    size: "35 people",
    stage: "Series A",
    context: "competitor",
    hiring: { level: "verified", detail: "Customer Success Manager, Dubai" },
    inShort:
      "The best known booking tool for Gulf clinics. English first, with reminders by SMS only. Starter plan is AED 49 per month after a price change read 2 days ago.",
    facts: [
      f("Founded", "2019", "public", 8, "High"),
      f("People", "About 35", "public", 8, "Medium"),
      f("Funding", "Series A, announced 8 months ago", "public", 8, "Medium"),
      f("Price", "Starter AED 49, Pro AED 129 per month", "public", 2, "High"),
      f("Arabic", "Not offered in the patient app", "public", 2, "High"),
    ],
    reasons: [
      s("Same buyer: clinic owners and practice managers.", "inferred", 2, "High"),
      s("Reminders are SMS only, with no WhatsApp.", "public", 2, "High"),
    ],
    mentions: [],
    roles: [],
    product: {
      description: "Online booking page, SMS reminders and a simple patient list.",
      pricing: "Starter AED 49, Pro AED 129 per month",
      customers: ["Gulf Smile Group", "Nova Physio"],
      challenge: s("Arabic patients and WhatsApp-first clinics", "inferred", 2, "Medium"),
    },
    similar: [
      {
        name: "Calyra Health",
        why: "Also sells booking to Gulf clinics",
        difference: "Arabic first, with a WhatsApp add-on",
        companyId: "calyra-health",
      },
    ],
    signals: [
      {
        id: "cf-1",
        daysAgo: 2,
        kind: "Product",
        text: "Starter plan dropped from AED 59 to AED 49 per month.",
        source: "public",
        sourceName: "clinicflow.test/pricing",
      },
      {
        id: "cf-2",
        daysAgo: 20,
        kind: "Hiring",
        text: "Hiring for Customer Success Manager, Dubai.",
        source: "verified",
        sourceName: "clinicflow.test/careers",
      },
    ],
    sources: [
      { name: "clinicflow.test/pricing", usedFor: "Price", readDaysAgo: 2, state: "Read" },
      { name: "clinicflow.test/careers", usedFor: "Hiring", readDaysAgo: 5, state: "Read" },
      { name: "Press and news", usedFor: "Funding", readDaysAgo: 8, state: "From earlier run" },
    ],
    peopleIds: [],
    tags: ["Competitor", "Booking", "Gulf"],
  },
  {
    id: "calyra-health",
    name: "Calyra Health",
    domain: "calyrahealth.test",
    oneLiner: "Arabic first clinic management with a WhatsApp reminder add-on.",
    city: "Riyadh",
    size: "60 people",
    stage: "Series A",
    context: "competitor",
    hiring: { level: "signal", detail: "Two sales roles removed from careers page" },
    inShort:
      "A larger Riyadh company with Arabic first software and records for bigger clinics. Heavier to set up than Slotwise, with WhatsApp reminders as an add-on.",
    facts: [
      f("Founded", "2018", "public", 9, "High"),
      f("People", "About 60", "public", 9, "Low"),
      f("Funding", "Unknown", "unknown"),
      f("Price", "From AED 220 per month, WhatsApp add-on AED 40", "public", 3, "Medium"),
      f("Arabic", "Full Arabic patient and staff interface", "public", 3, "High"),
    ],
    reasons: [
      s("Arabic and WhatsApp are the features Slotwise also sells.", "public", 3, "High"),
      s("Targets clinics with 10 or more staff, above Slotwise's start.", "inferred", 3, "Medium"),
    ],
    mentions: [],
    roles: [],
    product: {
      description: "Clinic management, records, booking and billing in Arabic and English.",
      pricing: "From AED 220 per month",
      customers: ["Al Noor Medical"],
      challenge: s("Setup time for small clinics", "inferred", 3, "Low"),
    },
    similar: [
      {
        name: "ClinicFlow",
        why: "Also sells booking to Gulf clinics",
        difference: "English first, SMS reminders only",
        companyId: "clinicflow",
      },
    ],
    signals: [
      {
        id: "ca-1",
        daysAgo: 16,
        kind: "Product",
        text: "Added a WhatsApp reminder add-on at AED 40 per month.",
        source: "public",
        sourceName: "calyrahealth.test/pricing",
      },
    ],
    sources: [
      { name: "calyrahealth.test/pricing", usedFor: "Price", readDaysAgo: 3, state: "Read" },
      { name: "calyrahealth.test/careers", usedFor: "Hiring", readDaysAgo: 3, state: "Read" },
    ],
    peopleIds: [],
    tags: ["Competitor", "Clinic management", "Arabic"],
  },
];

/* ------------------------------------------------------------ partners */

const partners: Company[] = [
  {
    id: "dentasupply",
    name: "DentaSupply",
    domain: "dentasupply.test",
    oneLiner: "Dental consumables supplier delivering to 600 clinics in the UAE.",
    city: "Dubai",
    size: "45 people",
    context: "customer",
    hiring: { level: "unknown" },
    inShort:
      "A supplier whose sales reps visit dental clinics every month. A natural way to reach the same buyers you want.",
    facts: [
      f("Customers", "About 600 UAE clinics", "public", 6, "Medium"),
      f("Reach", "Monthly rep visits", "public", 6, "Medium"),
    ],
    reasons: [s("Their reps already talk to dental practice managers.", "inferred", 6, "Medium")],
    mentions: [],
    roles: [],
    similar: [],
    product: {
      description: "Gloves, composites, sterilisation supplies and small equipment.",
      customers: [],
    },
    signals: [],
    sources: [{ name: "dentasupply.test", usedFor: "Customers", readDaysAgo: 6, state: "Read" }],
    peopleIds: ["noor-h"],
    tags: ["Partner", "Distribution"],
  },
  {
    id: "insurelink",
    name: "InsureLink",
    domain: "insurelink.test",
    oneLiner: "Insurance eligibility checks for clinics in the Gulf.",
    city: "Abu Dhabi",
    size: "22 people",
    context: "customer",
    hiring: { level: "post", detail: "Posted that they are hiring a partner engineer" },
    inShort:
      "Checks patient insurance at booking. A booking tool that connects to it would help clinics with insured patients.",
    facts: [
      f("Integrations", "Three clinic systems listed", "public", 7, "High"),
      f("API", "Public documentation", "public", 7, "High"),
    ],
    reasons: [s("Public API and a partner page that invites booking tools.", "public", 7, "High")],
    mentions: [],
    roles: [],
    similar: [],
    product: {
      description: "Eligibility and pre-approval checks at the front desk.",
      customers: [],
    },
    signals: [],
    sources: [
      { name: "insurelink.test/partners", usedFor: "Integrations", readDaysAgo: 7, state: "Read" },
    ],
    peopleIds: ["fahad-m"],
    tags: ["Partner", "Integration"],
  },
  {
    id: "clinic-fitout-co",
    name: "Clinic Fitout Co",
    domain: "clinicfitout.test",
    oneLiner: "Interior fit-out for new and expanding clinics.",
    city: "Dubai",
    size: "30 people",
    context: "customer",
    hiring: { level: "unknown" },
    inShort:
      "Builds out new clinics. They know which clinics are opening before anyone else, which is when a clinic picks its software.",
    facts: [
      f("Projects", "12 clinic fit-outs shown on their site", "public", 8, "High"),
      f("Reach", "New and expanding clinics", "inferred", 8, "Medium"),
    ],
    reasons: [s("Clinics choose software while the fit-out is underway.", "inferred", 8, "Medium")],
    mentions: [],
    roles: [],
    similar: [],
    product: {
      description: "Design and build for dental, physio and skin clinics.",
      customers: [],
    },
    signals: [],
    sources: [{ name: "clinicfitout.test", usedFor: "Projects", readDaysAgo: 8, state: "Read" }],
    peopleIds: ["reem-a"],
    tags: ["Partner", "Referral"],
  },
];

export const founderCompanies: Company[] = [...clinics, ...competitors, ...partners];

/* -------------------------------------------------------------- people */

const person = (
  p: Omit<Person, "talksAbout" | "warmPaths"> & Partial<Pick<Person, "talksAbout" | "warmPaths">>,
): Person => ({ talksAbout: [], warmPaths: [], ...p });

export const founderPeople: Person[] = [
  person({
    id: "sana-k",
    name: "Sana K.",
    headline: "Founder, looking for a product-minded co-founder for a clinic operations tool",
    kind: "Founder",
    city: "Dubai",
    why: [
      s(
        "She posted about a clinic operations tool in Dubai, next to your booking product.",
        "public",
        3,
        "High",
      ),
      s(
        "Her background is clinic operations; yours is product and sales.",
        "inferred",
        3,
        "Medium",
      ),
    ],
    talksAbout: [
      { daysAgo: 3, text: "Looking for a product-minded co-founder", source: "public" },
      { daysAgo: 14, text: "Why clinic managers distrust software demos", source: "public" },
    ],
    warmPaths: [
      {
        viaName: "Layla M.",
        strength: "Medium",
        reason: "Layla M. invested in Sana's first company and follows you.",
        source: "inferred",
      },
    ],
    goals: ["Co-founder", "Customer discovery"],
  }),
  person({
    id: "tariq-b",
    name: "Tariq B.",
    headline: "Founder of a physiotherapy booking app in Riyadh",
    kind: "Founder",
    city: "Riyadh",
    why: [
      s(
        "Sells to physiotherapy clinics, one of your segments, and shares how he found his first 20 customers.",
        "public",
        9,
        "Medium",
      ),
    ],
    talksAbout: [{ daysAgo: 9, text: "How he found his first 20 clinics", source: "public" }],
  }),
  person({
    id: "nadia-h",
    name: "Nadia H.",
    headline: "Founder of a dental lab marketplace in Dubai",
    kind: "Founder",
    city: "Dubai",
    why: [s("Sells to the same dental buyers and is not a competitor.", "inferred", 10, "Medium")],
  }),
  person({
    id: "dr-yusuf-n",
    name: "Dr. Yusuf N.",
    headline: "Dentist and advisor to early healthcare startups",
    kind: "Advisor",
    city: "Dubai",
    why: [s("Runs two dental clinics and advises on clinic software buying.", "public", 7, "High")],
    talksAbout: [
      { daysAgo: 7, text: "What clinic owners ask before buying software", source: "public" },
    ],
  }),
  person({
    id: "layla-m",
    name: "Layla M.",
    headline: "Angel investor in healthcare software, Gulf",
    kind: "Investor",
    city: "Abu Dhabi",
    why: [
      s(
        "Invested in two clinic software companies and writes about adoption.",
        "public",
        12,
        "Medium",
      ),
    ],
  }),
  person({
    id: "dr-hana-saeed",
    name: "Dr. Hana Saeed",
    headline: "Owner, Saeed Dental",
    kind: "Buyer",
    companyId: "saeed-dental",
    companyName: "Saeed Dental",
    city: "Dubai",
    why: [
      s(
        "Owns a clinic that books by phone only and replied asking about Arabic reminders.",
        "told",
        1,
        "High",
      ),
    ],
    talksAbout: [{ daysAgo: 1, text: "Replied to your first note", source: "told" }],
    goals: ["Customer discovery"],
  }),
  person({
    id: "rami-a",
    name: "Rami A.",
    headline: "Practice manager, Marina Smile",
    kind: "Buyer",
    companyId: "marina-smile",
    companyName: "Marina Smile",
    city: "Dubai",
    why: [s("Runs the front desk that is hiring a receptionist.", "signal", 5, "Medium")],
    goals: ["Customer discovery"],
  }),
  person({
    id: "lina-n",
    name: "Lina N.",
    headline: "Front desk lead, Jumeirah Family Dental",
    kind: "Buyer",
    companyId: "jumeirah-family-dental",
    companyName: "Jumeirah Family Dental",
    city: "Dubai",
    why: [s("Reads the contact form that replaces online booking.", "public", 4, "Medium")],
    goals: ["Customer discovery"],
  }),
  person({
    id: "dr-karim-o",
    name: "Dr. Karim O.",
    headline: "Owner, Palm Ortho",
    kind: "Buyer",
    companyId: "palm-ortho",
    companyName: "Palm Ortho",
    city: "Dubai",
    why: [s("Opening a second branch and running long treatment plans.", "signal", 5, "Medium")],
    goals: ["Customer discovery"],
  }),
  person({
    id: "noor-h",
    name: "Noor H.",
    headline: "Head of partnerships, DentaSupply",
    kind: "Partner",
    companyId: "dentasupply",
    companyName: "DentaSupply",
    city: "Dubai",
    why: [s("Her reps visit the dental clinics you want to reach.", "inferred", 6, "Medium")],
    goals: ["Distribution"],
  }),
  person({
    id: "fahad-m",
    name: "Fahad M.",
    headline: "Partner engineer, InsureLink",
    kind: "Partner",
    companyId: "insurelink",
    companyName: "InsureLink",
    city: "Abu Dhabi",
    why: [s("Maintains the public API that booking tools connect to.", "public", 7, "High")],
    goals: ["Integration"],
  }),
  person({
    id: "reem-a",
    name: "Reem A.",
    headline: "Sales director, Clinic Fitout Co",
    kind: "Partner",
    companyId: "clinic-fitout-co",
    companyName: "Clinic Fitout Co",
    city: "Dubai",
    why: [s("Talks to clinic owners months before they open.", "inferred", 8, "Medium")],
    goals: ["Referral"],
  }),
];

export type FounderTab =
  "cofounders" | "similar" | "advisors" | "investors" | "buyers" | "partners";

export const FOUNDER_GROUPS: Record<FounderTab, { label: string; ids: string[] }> = {
  cofounders: { label: "Co-founders", ids: ["sana-k"] },
  similar: { label: "Similar founders", ids: ["tariq-b", "nadia-h"] },
  advisors: { label: "Advisors", ids: ["dr-yusuf-n"] },
  investors: { label: "Investors", ids: ["layla-m"] },
  buyers: { label: "Buyers", ids: ["dr-hana-saeed", "rami-a", "lina-n", "dr-karim-o"] },
  partners: { label: "Partners", ids: ["noor-h", "fahad-m", "reem-a"] },
};

export const COFOUNDER_SKILLS: {
  skill: string;
  you: string;
  her: string;
  source: ProvenanceKind;
}[] = [
  { skill: "Product and engineering", you: "Strong", her: "Some", source: "told" },
  { skill: "Clinic operations", you: "Some", her: "Strong", source: "public" },
  { skill: "Selling to clinic owners", you: "Some", her: "Strong", source: "inferred" },
  { skill: "Fundraising", you: "Unknown", her: "Some", source: "public" },
];

/* -------------------------------------------------------------- market */

export const MARKET_PROBLEMS: { problem: string; evidence: Sourced }[] = [
  {
    problem: "Patients cannot book without calling",
    evidence: s(
      "17 of 40 clinics sampled list only a phone number. 9 more use a contact form.",
      "public",
      3,
      "High",
    ),
  },
  {
    problem: "Missed appointments",
    evidence: s(
      "Reviews at 11 sampled clinics mention a patient not being reminded.",
      "public",
      4,
      "Medium",
    ),
  },
  {
    problem: "Arabic patients are poorly served by booking tools",
    evidence: s(
      "ClinicFlow's patient app is English only. Calyra Health offers Arabic.",
      "public",
      2,
      "High",
    ),
  },
  {
    problem: "Reminders happen on WhatsApp, not SMS",
    evidence: s(
      "28 of 40 clinics list a WhatsApp number as their main contact.",
      "public",
      3,
      "Medium",
    ),
  },
];

export const MARKET_MOVEMENT: {
  daysAgo: number;
  text: string;
  source: ProvenanceKind;
  sourceName: string;
}[] = [
  {
    daysAgo: 2,
    text: "ClinicFlow cut its Starter plan from AED 59 to AED 49.",
    source: "public",
    sourceName: "clinicflow.test/pricing",
  },
  {
    daysAgo: 16,
    text: "Calyra Health added a WhatsApp reminder add-on.",
    source: "public",
    sourceName: "calyrahealth.test/pricing",
  },
  {
    daysAgo: 25,
    text: "Palm Ortho opened a second branch.",
    source: "signal",
    sourceName: "Instagram",
  },
];

export const MARKET_READ: Sourced = s(
  "Dental is the best first segment: the largest count with a reachable buyer, and the weakest online booking. Dermatology is crowded with chain portals.",
  "inferred",
  1,
  "Medium",
);

/* --------------------------------------------------------- partnerships */

export type PartnerTag = "Distribution" | "Integration" | "Referral";

export const PARTNER_ROWS: {
  companyId: string;
  tag: PartnerTag;
  why: Sourced;
  draft: { subject: string; body: string; alt: string };
}[] = [
  {
    companyId: "dentasupply",
    tag: "Distribution",
    why: s("Reps visit about 600 UAE dental clinics every month.", "public", 6, "Medium"),
    draft: {
      subject: "A booking tool for the clinics you already visit",
      body: "Hi Noor,\n\nI am building Slotwise, online booking with Arabic and English reminders for clinics in Dubai. I am early and do not have customers to name yet, and I would like to learn from your reps how clinics decide on software.\n\nWould a 20 minute call next week work?\n\nBilal",
      alt: "Hi Noor,\n\nYour reps are in dental clinics every month, and I am trying to understand what slows those clinics down at the front desk. I build Slotwise, a small booking and reminder tool, and I have no customers to point to yet.\n\nCould I ask you three questions by phone this week?\n\nBilal",
    },
  },
  {
    companyId: "insurelink",
    tag: "Integration",
    why: s("Public API and a partner page inviting booking tools.", "public", 7, "High"),
    draft: {
      subject: "Connecting Slotwise to your eligibility API",
      body: "Hi Fahad,\n\nI read your partner page and the eligibility API documentation. Slotwise is a small booking product for clinics and I would like to understand how a booking tool connects to InsureLink.\n\nCould you point me to the right contact, or tell me what a first integration involves?\n\nBilal",
      alt: "Hi Fahad,\n\nI am building a booking tool for clinics in Dubai and many of the clinics I talk to check insurance at the front desk. Is there a sandbox I could try your eligibility API against? I am early and have no live customers yet.\n\nThank you,\nBilal",
    },
  },
  {
    companyId: "clinic-fitout-co",
    tag: "Referral",
    why: s(
      "Meets clinic owners while they are choosing systems for a new site.",
      "inferred",
      8,
      "Medium",
    ),
    draft: {
      subject: "Booking software for the clinics you build",
      body: "Hi Reem,\n\nI am building Slotwise, a booking and reminder tool for clinics. Your clients choose their front desk systems while the fit-out is under way, and I would like to hear what they ask for.\n\nCould we talk for 15 minutes this month?\n\nBilal",
      alt: "Hi Reem,\n\nWhen you finish a clinic, who sets up the booking and reminders? I am building Slotwise for that moment and I am looking for advice, not a commitment. I have no customers to name yet.\n\nWould you be open to a short call?\n\nBilal",
    },
  },
];

/* ------------------------------------------------------- go to market */

export const GTM_CHANNELS: {
  channel: string;
  evidence: Sourced;
  worth: "Yes" | "Maybe" | "Not yet";
}[] = [
  {
    channel: "Direct messages to clinic owners",
    evidence: s(
      "Owners are named on 3 of 5 clinic sites and one has already replied.",
      "told",
      1,
      "High",
    ),
    worth: "Yes",
  },
  {
    channel: "Supplier partners",
    evidence: s("DentaSupply reps visit about 600 clinics monthly.", "public", 6, "Medium"),
    worth: "Maybe",
  },
  {
    channel: "Dental association events",
    evidence: s("Two UAE dental events listed in the next quarter.", "public", 10, "Medium"),
    worth: "Maybe",
  },
  {
    channel: "Paid search",
    evidence: s("No search volume data read for Arabic clinic software terms.", "unknown"),
    worth: "Not yet",
  },
];

export const GTM_CONTENT: Sourced[] = [
  s(
    "A short guide: how to cut missed appointments with WhatsApp reminders.",
    "inferred",
    2,
    "Medium",
  ),
  s("A comparison of booking tools for Arabic speaking patients.", "inferred", 2, "Medium"),
];

export const GTM_AMPLIFIERS: { personId: string; why: Sourced }[] = [
  {
    personId: "dr-yusuf-n",
    why: s("Advises clinic owners on software choices.", "public", 7, "High"),
  },
  {
    personId: "noor-h",
    why: s("Her reps reach dental practice managers monthly.", "inferred", 6, "Medium"),
  },
];

export const GTM_FIRST_TEST: Sourced = s(
  "Write to the 5 researched dental clinics and ask Dr. Saeed for a 20 minute call. Judge it on replies, not on sign-ups.",
  "inferred",
  1,
  "Medium",
);

/* ------------------------------------------------------ competitor table */

export type CompetitorCol = "you" | "clinicflow" | "calyra-health" | "spreadsheets";

export const COMPETITOR_COLS: { id: CompetitorCol; name: string; companyId?: string }[] = [
  { id: "you", name: "You (Slotwise)" },
  { id: "clinicflow", name: "ClinicFlow", companyId: "clinicflow" },
  { id: "calyra-health", name: "Calyra Health", companyId: "calyra-health" },
  { id: "spreadsheets", name: "Spreadsheets and WhatsApp" },
];

export const COMPETITOR_ROWS: { label: string; cells: Record<CompetitorCol, Sourced> }[] = [
  {
    label: "Positioning",
    cells: {
      you: s("Booking and reminders, set up in one afternoon", "told", 6),
      clinicflow: s("Booking and SMS reminders for Gulf clinics", "public", 2, "High"),
      "calyra-health": s("Arabic first clinic management", "public", 3, "High"),
      spreadsheets: s("Free, familiar, and manual", "inferred", 3, "Medium"),
    },
  },
  {
    label: "Price",
    cells: {
      you: s("AED 149 per month", "told", 6),
      clinicflow: s("Starter AED 49, Pro AED 129", "public", 2, "High"),
      "calyra-health": s("From AED 220", "public", 3, "Medium"),
      spreadsheets: s("Staff time only", "inferred", 3, "Low"),
    },
  },
  {
    label: "Arabic",
    cells: {
      you: s("Yes, patient messages", "told", 6),
      clinicflow: s("No", "public", 2, "High"),
      "calyra-health": s("Yes, full interface", "public", 3, "High"),
      spreadsheets: s("Whatever the staff write", "inferred", 3, "Low"),
    },
  },
  {
    label: "WhatsApp reminders",
    cells: {
      you: s("Yes", "told", 6),
      clinicflow: s("No, SMS only", "public", 2, "High"),
      "calyra-health": s("Add-on, AED 40", "public", 3, "High"),
      spreadsheets: s("By hand", "inferred", 3, "Medium"),
    },
  },
  {
    label: "Hiring",
    cells: {
      you: s("Not hiring", "told", 6),
      clinicflow: s("Hiring for Customer Success Manager", "verified", 5, "High"),
      "calyra-health": s("Possible signal: two sales roles removed", "signal", 3, "Low"),
      spreadsheets: s("Unknown", "unknown"),
    },
  },
  {
    label: "Last change",
    cells: {
      you: s("Not applicable", "told", 6),
      clinicflow: s("Starter price cut, 2 days ago", "public", 2, "High"),
      "calyra-health": s("WhatsApp add-on, 16 days ago", "public", 3, "High"),
      spreadsheets: s("Unknown", "unknown"),
    },
  },
];

export const DIFFERENCES: { kind: "lead" | "lack"; text: Sourced }[] = [
  {
    kind: "lead",
    text: s("Arabic and WhatsApp reminders are included in the price.", "public", 3, "High"),
  },
  {
    kind: "lead",
    text: s(
      "Setup takes an afternoon, where Calyra Health needs onboarding.",
      "inferred",
      3,
      "Medium",
    ),
  },
  {
    kind: "lack",
    text: s(
      "No insurance eligibility check. ClinicFlow connects to two insurers.",
      "public",
      2,
      "Medium",
    ),
  },
  { kind: "lack", text: s("No customer logos or case studies yet.", "unknown", 6) },
  { kind: "lack", text: s("Higher price than ClinicFlow's Starter plan.", "public", 2, "High") },
];

export interface CompetitorChange {
  id: string;
  companyId: string;
  daysAgo: number;
  what: string;
  before: string;
  after: string;
  source: ProvenanceKind;
  sourceName: string;
}

export const CHANGES_INITIAL: CompetitorChange[] = [
  {
    id: "cf-price-1",
    companyId: "clinicflow",
    daysAgo: 2,
    what: "ClinicFlow changed its pricing page",
    before: "Starter AED 59 per month",
    after: "Starter AED 49 per month",
    source: "public",
    sourceName: "clinicflow.test/pricing",
  },
  {
    id: "ca-wa-1",
    companyId: "calyra-health",
    daysAgo: 16,
    what: "Calyra Health added a WhatsApp add-on",
    before: "Reminders by SMS only",
    after: "WhatsApp reminders as an add-on, AED 40 per month",
    source: "public",
    sourceName: "calyrahealth.test/pricing",
  },
];

/* ------------------------------------------------------------- project */

export interface ProjectDraft {
  id: string;
  companyId: string;
  personName: string;
  subject: string;
  state: "waiting" | "approved";
}

export interface ProjectTask {
  id: string;
  text: string;
  done: boolean;
}

export interface ProjectState {
  name: string;
  paused: boolean;
  drafts: ProjectDraft[];
  tasks: ProjectTask[];
  notes: string;
  linked: string[];
}

export const PROJECT_INITIAL: ProjectState = {
  name: "First 20 clinics in Dubai",
  paused: false,
  drafts: [
    {
      id: "d-1",
      companyId: "marina-smile",
      personName: "Rami A.",
      subject: "Online booking for Marina Smile, in Arabic and English",
      state: "waiting",
    },
    {
      id: "d-2",
      companyId: "saeed-dental",
      personName: "Dr. Hana Saeed",
      subject: "Re: how reminders work in Arabic",
      state: "waiting",
    },
  ],
  tasks: [
    { id: "t-1", text: "Find the buyer at Al Barsha Dental Care", done: false },
    { id: "t-2", text: "Write to Jumeirah Family Dental", done: false },
    { id: "t-3", text: "Book a call with Dr. Saeed", done: false },
    { id: "t-4", text: "Import the Dubai dental list", done: true },
  ],
  notes:
    "Dr. Saeed asked about Arabic reminders. Lead with the Arabic demo, not price. ClinicFlow Starter is AED 49, so expect the price question.",
  linked: [
    "saeed-dental",
    "marina-smile",
    "jumeirah-family-dental",
    "al-barsha-dental-care",
    "palm-ortho",
  ],
};

export const PROJECT_STAGES: { label: string; count: number }[] = [
  { label: "Import", count: 412 },
  { label: "Research", count: 5 },
  { label: "Find buyers", count: 4 },
  { label: "Draft", count: 2 },
  { label: "Review", count: 2 },
  { label: "Send", count: 2 },
  { label: "Follow up", count: 0 },
];

export const PROJECT_RESULTS: { label: string; count: number }[] = [
  { label: "Sent", count: 2 },
  { label: "Awaiting reply", count: 1 },
  { label: "Replied", count: 1 },
  { label: "Bounced", count: 0 },
  { label: "Demo booked", count: 0 },
];
