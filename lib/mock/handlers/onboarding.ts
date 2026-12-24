import type {
  GoalOut,
  HelperOut,
  OnboardingDraft,
  PrefillRow,
  UnderstandResult,
  UnderstandRow,
} from "@/lib/api-client/pending-paths";
import type { Profile } from "@/lib/api-client/client";
import { suggestJourney } from "@/lib/journeys/suggest";

import { derivePrefill, findPersona } from "../fixtures/personas";
import { fail, json, route, unauthorized } from "../transport";

const MEANING = {
  job_seeker: "We would look at about 40 to 60 companies that fit your background.",
  founder: "We would look at about 30 to 50 companies that could buy from you.",
  explore: "We would show you every industry Inroad covers and the companies in them.",
  meet_people: "We would look for about 3 to 5 people worth an introduction.",
} as const;

const KNOWN_SKILLS = [
  "Python",
  "PostgreSQL",
  "SQL",
  "Kafka",
  "AWS",
  "React",
  "TypeScript",
  "Java",
  "Go",
  "Product",
  "Design",
  "Sales",
  "Marketing",
  "Data analysis",
];

const WORDS: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
};

function yearsIn(text: string): string {
  const m = /(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\+?\s+years?/i.exec(text);
  if (!m) return "Not stated";
  const n = WORDS[m[1].toLowerCase()] ?? Number(m[1]);
  return `${n} years`;
}

route("POST", "/api/onboarding/understand", ({ body, user }) => {
  if (!user) return unauthorized();
  const { about = "", goal = "" } = (body ?? {}) as { about?: string; goal?: string };
  const letters = about.replace(/[^a-z]/gi, "");
  // Only gibberish (too short or no vowels, e.g. "asdf") is unreadable.
  if (letters.length < 3 || !/[aeiou]/i.test(letters)) {
    return fail(422, "unreadable", "We did not understand that.");
  }

  const draft = user.draft;
  const journey = suggestJourney(goal, about);
  const skills = KNOWN_SKILLS.filter((s) => new RegExp(`\\b${s}\\b`, "i").test(about));
  const row = (key: string) => draft?.rows.find((r) => r.key === key)?.value ?? null;

  const aboutRows: UnderstandRow[] = [
    { label: "Name", value: draft?.name ?? "Not stated", source: "told" },
    { label: "Role", value: row("role") ?? about.split(/[.,]/)[0].trim(), source: "told" },
    { label: "Experience", value: yearsIn(about), source: "told" },
    { label: "Skills", value: skills.join(", ") || "Not stated", source: "told" },
    { label: "Location", value: row("location") ?? "Not stated", source: "told" },
  ];
  const goalRows: UnderstandRow[] = [
    { label: "Looking for", value: goal.trim() || "Not stated", source: "told" },
    { label: "Not looking for", value: "Not stated", source: "told" },
    { label: "Timeline", value: goal.trim() ? "Next 90 days" : "Not stated", source: "told" },
  ];

  const result: UnderstandResult = {
    about: aboutRows,
    goal: goalRows,
    confirm:
      journey === "job_seeker"
        ? {
            label: "Seniority",
            question: "Seniority: we would aim for mid-level to senior. Right?",
            value: "Mid-level to senior",
          }
        : null,
    meaning: MEANING[journey],
    suggested_journey: journey,
    fields: {
      target_roles: goal.trim() ? [goal.trim().slice(0, 80)] : [],
      work_preference: /remote/i.test(`${about} ${goal}`) ? ["remote"] : [],
      regions: [],
      location: row("location"),
      years_experience: Number.parseInt(yearsIn(about), 10) || null,
      skills,
    },
  };
  return json(result);
});

function lookupStatus(rows: PrefillRow[]): OnboardingDraft["lookup_status"] {
  const filled = rows.filter((r) => r.value).length;
  return filled === 0 ? "nothing" : filled < 3 ? "thin" : "found";
}

function startDraft(email: string, down: boolean): OnboardingDraft {
  const prefill = findPersona(email)?.prefill ?? derivePrefill(email);
  const rows = prefill.rows.filter((r) => r.value);
  return {
    lookup_status: down ? "failed" : lookupStatus(rows),
    step: 1,
    rows: down ? [] : rows,
    name: down ? null : prefill.name,
    about: "",
    goal: "",
    journey: null,
  };
}

route("GET", "/api/onboarding/draft", ({ user, state }) => {
  if (!user) return unauthorized();
  const persona = findPersona(user.email);
  if (!user.draft && !user.profile) {
    user.draft = startDraft(user.email, state.flags.lookupDown);
    if (persona?.resumeStep) user.draft.step = persona.resumeStep;
  }
  return json(user.draft);
});

route("PUT", "/api/onboarding/draft", ({ body, user }) => {
  if (!user) return unauthorized();
  const next = body as Omit<OnboardingDraft, "lookup_status">;
  user.draft = { ...(user.draft ?? startDraft(user.email, false)), ...next };
  return json(user.draft);
});

route("POST", "/api/onboarding/complete", ({ body, user }) => {
  if (!user) return unauthorized();
  const { journey, profile, title } = body as {
    journey: NonNullable<GoalOut["journey"]>;
    profile: object;
    title: string;
  };
  user.profile = {
    id: `profile-${user.id}`,
    user_id: user.id,
    ...profile,
  } as Profile;
  user.goal = { text: title || "Find my next role", journey };
  user.draft = null;
  const goal = goalList(user).items[0];
  return json({ profile: user.profile, goal, run: null });
});

route("POST", "/api/onboarding/lookup/link", ({ user }) =>
  user ? json({ rows: [], name: null, about: null }) : unauthorized(),
);

route("POST", "/api/onboarding/lookup/retry", ({ user, state }) => {
  if (!user) return unauthorized();
  const fresh = startDraft(user.email, state.flags.lookupDown);
  user.draft = { ...(user.draft ?? fresh), lookup_status: fresh.lookup_status, rows: fresh.rows };
  return json(user.draft);
});

function goalList(user: { goal: GoalOut }) {
  const { text, journey } = user.goal;
  const now = new Date().toISOString();
  return {
    items: journey
      ? [
          {
            id: "mock-goal",
            journey,
            title: text ?? "Find my next role",
            intent: {},
            intent_version: 1,
            status: "active",
            created_at: now,
            updated_at: now,
          },
        ]
      : [],
    max_active: 3,
  };
}

route("GET", "/api/goals", ({ user }) => (user ? json(goalList(user)) : unauthorized()));

route("POST", "/api/goals", ({ body, user }) => {
  if (!user) return unauthorized();
  const { journey, title } = body as { journey: GoalOut["journey"]; title: string };
  user.goal = { text: title, journey };
  return json(goalList(user).items[0], 201);
});

route("PATCH", "/api/goals/{goal_id}", ({ body, user }) => {
  if (!user) return unauthorized();
  const { title } = body as { title?: string };
  if (title) user.goal = { ...user.goal, text: title };
  return json(goalList(user).items[0]);
});

route("GET", "/api/helpers/me", ({ user }) => (user ? json(user.helper) : unauthorized()));

route("PUT", "/api/helpers/me", ({ body, user }) => {
  if (!user) return unauthorized();
  user.helper = body as HelperOut;
  return json(user.helper);
});
