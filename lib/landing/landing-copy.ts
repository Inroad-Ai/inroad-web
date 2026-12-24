/** Copy for the landing page. Product facts only: no numbers, quotes or prices until there are real ones. */

/** The one time promise. Home, the final call to action and Sign up all quote it. */
export const TIME_PROMISE = "About four minutes";

export const HERO = {
  eyebrow: "For job seekers, founders, explorers and networkers",
  title: "Tell us what you want. We will find the right people.",
  lede: "Inroad finds companies and people that fit your goal and tells you why each one matters. Nothing is sent until you say so, unless you turn on automatic sending.",
} as const;

export const HOW_STEPS = [
  {
    title: "Create your account",
    body: "Use an email and password, or Google. We email one link to confirm your address.",
  },
  {
    title: "Confirm what we found",
    body: "We read public pages that match your email. You edit or remove any line, and nothing is kept until you confirm.",
  },
  {
    title: "Answer two questions",
    body: "Who you are in one sentence, and what you want in the next 90 days.",
  },
  {
    title: "See your first results",
    body: "Companies and people for your goal, each with the reason and where it came from.",
  },
] as const;

export const TRUST = [
  {
    title: "A source on every claim",
    body: "Each fact shows where it was read and when. A funding round is never shown as a job opening.",
  },
  {
    title: "You decide what gets sent",
    body: "Inroad drafts. You read, edit and press Send. Automatic sending is off until you turn it on, and follow-ups stay with you unless you allow them.",
  },
  {
    title: "Nothing is kept until you confirm",
    body: "What we find about you stays on the confirm screen until you say it is right. Wrong or unwanted? Remove it.",
  },
] as const;

export const FAQ = [
  {
    q: "How does Inroad know about me?",
    a: "From your email address we look up public details such as your name, role and company. You see every line with its source, and you can edit or remove any of it. We do not search your name or browse social media.",
  },
  {
    q: "What if it finds the wrong person, or nothing?",
    a: "Choose Clear everything, or skip the step and tell us yourself. Nothing found is ever saved without your confirmation.",
  },
  {
    q: "Do you send emails automatically?",
    a: "Not unless you turn it on. By default Inroad drafts and you read, edit and approve every message before anything is sent. Automatic sending is an optional setting that stays off until you choose it, and you can switch it off again at any time.",
  },
  {
    q: "Can I have more than one goal?",
    a: "Yes, up to three active goals at once. Switch between them from the top of the sidebar. Your profile is shared by all of them.",
  },
  {
    q: "Which goals does Inroad support?",
    a: "Finding a job, finding customers for your product, exploring an industry, and meeting people who can help. We suggest one from what you write, and you can pick another.",
  },
  {
    q: "Is it free?",
    a: "Free during early access. If that changes, you will hear about it well before anything is charged.",
  },
] as const;
