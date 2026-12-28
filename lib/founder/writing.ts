/** The ready rules of the founder's "How we write" page. */

export const FOUNDER_RULES: { rule: string; title: string; hint: string }[] = [
  {
    rule: "Keep it short, four lines at most.",
    title: "Short, four lines at most",
    hint: "Quick to read on a phone",
  },
  {
    rule: "Start with something they said or did themselves.",
    title: "Start with their own words",
    hint: "So they see it is about them",
  },
  {
    rule: "Begin with one short, warm sentence.",
    title: "Add a warm first line",
    hint: "One sentence before the reason",
  },
];

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** The rules written in the founder's own words, with where each sits in the list. */
export const founderOwnRules = (rules: string[]): { rule: string; at: number }[] =>
  rules.flatMap((rule, at) =>
    FOUNDER_RULES.some((ready) => same(ready.rule, rule)) ? [] : [{ rule, at }],
  );
