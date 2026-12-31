import type { ProvenanceKind } from "@/components/ui/Provenance";

export type { ProvenanceKind };
export type JourneyKey = "job_seeker" | "founder" | "explore" | "meet_people" | "general";

/** One claim with its source mark. Every claim on a screen is one of these. */
export interface Sourced {
  text: string;
  source: ProvenanceKind;
  /** Where it was read, shown in the hover detail. */
  sourceUrl?: string;
  /** Days before today that it was read. */
  readDaysAgo?: number;
  confidence?: "High" | "Medium" | "Low";
}

export interface Fact extends Sourced {
  label: string;
}

/** The only hiring wording the product may use. */
export type HiringLevel = "verified" | "post" | "signal" | "growth" | "unknown";

export const HIRING_TEXT: Record<HiringLevel, string> = {
  verified: "Hiring",
  post: "Posted that they are hiring",
  signal: "Possible signal",
  growth: "Growth signal",
  unknown: "No opening found",
};

export interface Role {
  id: string;
  title: string;
  where: string;
  /** Absent when the source gives no posting date. */
  postedDaysAgo?: number;
  evidence: string;
  /** 0 to 100, or null when it cannot be scored. */
  fit: number | null;
  /** Set when the evidence is a post rather than a careers page. */
  evidenceKind?: "careers" | "post";
  /** Days since we last read the page it came from. */
  checkedDaysAgo?: number;
}

export interface Signal {
  id: string;
  daysAgo: number;
  kind: "Funding" | "Hiring" | "Product" | "People" | "Press";
  text: string;
  source: ProvenanceKind;
  sourceName: string;
}

export interface SourceRow {
  name: string;
  usedFor: string;
  readDaysAgo: number;
  state: "Read" | "From earlier run" | "Failed";
}

/** Which first tab and wording the company page uses. */
export type CompanyContext = "job" | "customer" | "competitor" | "explore";

export interface Company {
  id: string;
  name: string;
  domain: string;
  oneLiner: string;
  city: string;
  size?: string;
  stage?: string;
  context: CompanyContext;
  /** 0 to 100 fit for the user. */
  score?: number;
  hiring: { level: HiringLevel; detail?: string };
  inShort: string;
  facts: Fact[];
  /** "Why this company, for you". */
  reasons: Sourced[];
  mentions: string[];
  roles: Role[];
  product: {
    description: string;
    pricing?: string;
    customers: string[];
    challenge?: Sourced;
  };
  similar: { name: string; why: string; difference: string; companyId?: string }[];
  signals: Signal[];
  sources: SourceRow[];
  peopleIds: string[];
  tags: string[];
  /** Skills the user has that match, and ones missing. */
  matched?: string[];
  missing?: string[];
  /** Where the company stands, when the API tracks it. */
  pipeline?: { stage: string; since: number; outcome?: string };
  /** The parts of the fit score. A null value is Unknown. */
  scoreParts?: { label: string; value: number | null; note: string }[];
}

export type PersonKind =
  | "Hiring"
  | "Peer"
  | "Leader"
  | "Team"
  | "Expert"
  | "Mentor"
  | "Collaborator"
  | "Buyer"
  | "Partner"
  | "Founder"
  | "Advisor"
  | "Investor"
  | "Researcher"
  | "You know them";

export interface WarmPath {
  viaName: string;
  strength: "Strong" | "Medium" | "Weak";
  reason: string;
  source: ProvenanceKind;
}

export interface Person {
  id: string;
  name: string;
  headline: string;
  kind: PersonKind;
  companyId?: string;
  companyName?: string;
  city?: string;
  /** "Why you two should talk". Never just a shared job title. */
  why: Sourced[];
  talksAbout: { daysAgo: number; text: string; source: ProvenanceKind }[];
  warmPaths: WarmPath[];
  /** Their public profile, when one was found. */
  profileUrl?: string;
  /** Only set after the user's own lookup. */
  email?: {
    address: string;
    /** The API's email status, kept as is so every surface reads it the same way. */
    status: string;
    /** Null when the provider was not recorded. */
    provider: string | null;
    /** Null when the address was never checked; left out when the source does not say. */
    checkedAt?: string | null;
  };
  goals?: string[];
  /** Where this person sits relative to their company, for ordering. */
  relation?: "Manager" | "Leader" | "Recruiter" | "Founder" | "Former colleague";
  /** Set when matching picked them for the job: 1 is the best person to write to. */
  contactRank?: number;
  /** Also uses IntroLee, so an introduction on IntroLee is possible. */
  onInroad?: boolean;
  /** IANA zone, for suggesting times in both time zones. */
  tz?: string;
}

/** The message record shared by Write, Review, Messages and Activity. */
export type MessageStatus =
  | "Draft"
  | "Ready for review"
  | "Approved"
  | "Scheduled"
  | "Sent"
  | "Replied"
  | "Follow-up due"
  | "Bounced"
  | "Stopped";

export interface Goal {
  id: string;
  text: string;
  journey: JourneyKey;
  paused: boolean;
  /** Finished goals stay in the list but no longer count toward the limit of active goals. */
  done?: boolean;
  /** The journey's own answers, such as the industry. Only the live API sends it. */
  intent?: Record<string, unknown>;
  createdAt: number;
}
