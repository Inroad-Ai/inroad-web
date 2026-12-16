import type { GoalOut, HelperOut, OnboardingDraft } from "@/lib/api-client/pending-paths";
import type { Profile } from "@/lib/api-client/client";

import { PERSONAS, userIdFor, type Journey } from "./fixtures/personas";

export interface MockUser {
  id: string;
  email: string;
  profile: Profile | null;
  goal: GoalOut;
  draft: OnboardingDraft | null;
  helper: HelperOut | null;
  /** Account-page state, created on first use. */
  account?: MockAccount;
}

export interface MockNotification {
  id: string;
  domain: string;
  kind: "followed_company" | "hiring_fit";
  signal_type: string;
  provider: string;
  title: string;
  url: string;
  excerpt: string | null;
  event_start: string | null;
  reasons: string[];
  created_at: string;
  unread: boolean;
  opened_at: string | null;
  researched_at: string | null;
  dismissed: boolean;
}

export interface MockAccount {
  connections: Record<string, { status: "connected" | "invalid"; at: string; created: string }>;
  llm: Record<string, { provider: string; model: string; at: string }>;
  settings: {
    follow_up_cadence: string;
    max_sequence_index: number;
    opportunity_alerts_enabled: boolean;
    daily_review_enabled: boolean;
  };
  learningCleared: boolean;
  /** The bell count was cleared by opening the list. */
  bellSeen?: boolean;
  careerArc: Record<string, unknown> | null;
  notifications: MockNotification[];
}

export interface MockFlags {
  slow: boolean;
  lookupDown: boolean;
  linkExpired: boolean;
  /** Every Screen shows its error state. */
  dataError: boolean;
}

export interface MockState {
  version: 1;
  users: Record<string, MockUser>;
  /** The last emailed sign-in link. */
  link: { email: string; token: string; mode: "signup" | "login"; expired: boolean } | null;
  flags: MockFlags;
}

const KEY = "inroad:mock:v1";

function profileFor(email: string, name: string, about: string, skills: string[], city: string) {
  const [first, ...rest] = name.split(" ");
  const id = userIdFor(email);
  const profile: Profile = {
    id: `profile-${id}`,
    user_id: id,
    first_name: first,
    last_name: rest.join(" "),
    email,
    phone: "",
    location: city,
    linkedin_url: null,
    github_url: null,
    portfolio_url: null,
    x_url: null,
    resume_parsed_json: null,
    career_arc_parsed_json: null,
    work_preference: ["remote"],
    target_roles: [],
    summary: about,
    skills,
  };
  return profile;
}

export function seedState(): MockState {
  const users: Record<string, MockUser> = {};
  for (const p of PERSONAS.filter((x) => x.returning)) {
    const id = userIdFor(p.email);
    users[id] = {
      id,
      email: p.email,
      profile: profileFor(p.email, p.name, p.about, p.skills, p.prefill.city ?? ""),
      goal: { text: p.goal, journey: p.journey },
      draft: null,
      helper: p.helperOffer ? { offer: p.helperOffer, visible: true } : null,
    };
  }
  return {
    version: 1,
    users,
    link: null,
    flags: { slow: false, lookupDown: false, linkExpired: false, dataError: false },
  };
}

let memory: MockState | null = null;

export function loadState(): MockState {
  if (memory) return memory;
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as MockState;
        if (parsed.version === 1) return (memory = parsed);
      }
    } catch {
      // Unreadable or blocked storage: start from the seed.
    }
  }
  return (memory = seedState());
}

export function saveState(): void {
  if (typeof window === "undefined" || !memory) return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(memory));
  } catch {
    // Quota or blocked storage: keep the in-memory copy for this tab.
  }
}

export function resetState(): void {
  memory = seedState();
  saveState();
}

export function ensureUser(email: string): MockUser {
  const state = loadState();
  const id = userIdFor(email);
  const existing = state.users[id];
  if (existing) return existing;
  const user: MockUser = {
    id,
    email: email.toLowerCase(),
    profile: null,
    goal: { text: null, journey: null },
    draft: null,
    helper: null,
  };
  state.users[id] = user;
  saveState();
  return user;
}

export function setJourney(user: MockUser, journey: Journey | null): void {
  user.goal.journey = journey;
  saveState();
}

export function buildProfile(
  email: string,
  name: string | null,
  about: string,
  location: string | null,
): Profile {
  return profileFor(email, name ?? email.split("@")[0], about, [], location ?? "");
}
