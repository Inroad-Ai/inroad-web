/** Her writing rules: at most ten, each 1 to 200 characters, no repeats. */

export const MAX_RULES = 10;
export const MAX_RULE = 200;

export function cleanRules(rules: string[]): string[] {
  const seen = new Set<string>();
  return rules
    .map((rule) => rule.trim().slice(0, MAX_RULE))
    .filter((rule) => {
      const key = rule.toLowerCase();
      if (!rule || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, MAX_RULES);
}

/** Why a new or changed rule cannot be saved, or null when it can. `at` is the
 * rule being changed, which may keep its own words. */
export function ruleProblem(rules: string[], text: string, at?: number): string | null {
  const value = text.trim();
  if (!value) return "Write the rule first.";
  if (value.length > MAX_RULE) return `Keep a rule under ${MAX_RULE} characters.`;
  if (rules.some((rule, i) => i !== at && rule.toLowerCase() === value.toLowerCase())) {
    return "You already have that rule.";
  }
  if (at === undefined && rules.length >= MAX_RULES) return `You can have ${MAX_RULES} rules.`;
  return null;
}

/** Ready rules, each one something the writer can follow from a written message alone. */
export const PRESET_RULES: { rule: string; title: string; hint: string }[] = [
  {
    rule: "Keep it short, four lines at most.",
    title: "Short, four lines at most",
    hint: "Quick to read on a phone",
  },
  {
    rule: "Start with something they said or did themselves.",
    title: "Start with their own words",
    hint: "So it is clear the message is about them",
  },
  {
    rule: "Begin with one short, warm sentence.",
    title: "Add a warm first line",
    hint: "One sentence before the reason",
  },
  {
    rule: "Ask one clear question at the end.",
    title: "End with one question",
    hint: "Easier to answer",
  },
  {
    rule: "Use plain words and no buzzwords.",
    title: "Plain words only",
    hint: "No buzzwords",
  },
];

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export const hasRule = (rules: string[], rule: string): boolean =>
  rules.some((other) => same(other, rule));

export const toggleRule = (rules: string[], rule: string): string[] =>
  hasRule(rules, rule) ? rules.filter((other) => !same(other, rule)) : [...rules, rule];

/** Rules in the person's own words, with where each sits in the saved list. */
export const ownRules = (rules: string[]): { rule: string; at: number }[] =>
  rules.flatMap((rule, at) =>
    PRESET_RULES.some((preset) => same(preset.rule, rule)) ? [] : [{ rule, at }],
  );

export const TONES = [
  { id: "like_me", label: "Like me" },
  { id: "friendly", label: "Friendly" },
  { id: "direct", label: "Direct" },
  { id: "formal", label: "Formal" },
] as const;

interface Draft {
  person_id: string;
  person_name: string;
  person_title?: string | null;
  company_name?: string | null;
  subject?: string | null;
  body: string;
  created_at: string;
}

/** The newest written message to someone of this goal. */
export function latestLetter(drafts: Draft[], people: { id: string }[]) {
  const mine = new Set(people.map((person) => person.id));
  const draft = drafts
    .filter((d) => mine.has(d.person_id))
    .sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
  return draft
    ? {
        personId: draft.person_id,
        name: draft.person_name,
        role: [draft.person_title, draft.company_name].filter(Boolean).join(", "),
        subject: draft.subject,
        body: draft.body,
      }
    : null;
}

export const wordCount = (text: string): number => text.split(/\s+/).filter(Boolean).length;
