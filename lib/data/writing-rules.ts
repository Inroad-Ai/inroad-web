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
