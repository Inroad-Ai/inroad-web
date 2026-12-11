import type {
  GoalOut,
  HelperOut,
  OnboardingDraft,
  UnderstandResult,
  UnderstandRow,
} from "@/lib/api-client/pending-paths";
import { suggestJourney } from "@/lib/journeys/suggest";

import { derivePrefill, findPersona } from "../fixtures/personas";
import { fail, json, route, unauthorized } from "../transport";

const MEANING = {
  job_seeker: "We would look at about 40 to 60 companies that fit your background.",
  founder: "We would look at about 30 to 50 companies that could buy from you.",
  explore: "We would start you with about 6 industries and the companies in them.",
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

route("POST", "/api/onboarding/prefill", ({ body, state }) => {
  const { email } = (body ?? {}) as { email?: string };
  const address = (email ?? "").trim().toLowerCase();
  if (!address) return fail(422, "invalid_email", "Enter a valid email address.");
  if (state.flags.lookupDown) {
    return fail(503, "lookup_unavailable", "The lookup service is not available.");
  }
  const persona = findPersona(address);
  const prefill = persona?.prefill ?? derivePrefill(address);
  const filled = prefill.rows.filter((r) => r.value).length;
  const status = filled === 0 ? "nothing" : filled < 3 ? "thin" : "found";
  return json({ status, ...prefill, rows: status === "nothing" ? [] : prefill.rows });
});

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
  };
  return json(result);
});

route("GET", "/api/onboarding/draft", ({ user }) => {
  if (!user) return unauthorized();
  const persona = findPersona(user.email);
  if (!user.draft && persona?.resumeStep && !user.profile) {
    user.draft = {
      step: persona.resumeStep,
      rows: persona.prefill.rows,
      name: persona.prefill.name,
      about: "",
      goal: "",
      journey: null,
    };
  }
  return json(user.draft);
});

route("PUT", "/api/onboarding/draft", ({ body, user }) => {
  if (!user) return unauthorized();
  user.draft = body as OnboardingDraft;
  return json(user.draft);
});

route("GET", "/api/goals", ({ user }) => (user ? json(user.goal) : unauthorized()));

route("PUT", "/api/goals", ({ body, user }) => {
  if (!user) return unauthorized();
  user.goal = body as GoalOut;
  return json(user.goal);
});

route("GET", "/api/helpers/me", ({ user }) => (user ? json(user.helper) : unauthorized()));

route("PUT", "/api/helpers/me", ({ body, user }) => {
  if (!user) return unauthorized();
  user.helper = body as HelperOut;
  return json(user.helper);
});
