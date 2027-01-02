import type { JourneyId } from "@/lib/api-client/pending-paths";
import { FEATURES } from "@/lib/features";

export type LandingPipeline = Exclude<JourneyId, "general">;

export const HERO_NOTE =
  "Free to start. No card. Nothing is sent unless you approve it or turn on automatic sending.";

interface PipelineCopy {
  hero: { title: string; lede: string; placeholder: string; empty: string; cta: string };
  tagline: string;
  chips: string[];
  proof: {
    to: string;
    role: string;
    cards: { title: string; quote: string; source: string }[];
    lines: string[];
  };
  example: {
    request: string;
    rows: { name: string; detail: string; tag: string }[];
    draftLabel: string;
    draft: string;
  };
}

const card = (title: string, quote: string, source: string) => ({ title, quote, source });
const row = (name: string, detail: string, tag: string) => ({ name, detail, tag });

export const LANDING: Record<LandingPipeline, PipelineCopy> = {
  founder: {
    hero: {
      title: "Get your first customers",
      lede: "Paste your website. We find companies that need it now and help you write to them.",
      placeholder: "Paste your website, or say what you sell and who buys it",
      empty: "Paste your website or say what you sell first.",
      cta: "Find my customers",
    },
    tagline: "From your website to your first yes",
    chips: ["Found", "Draft", "Sent", "Replied"],
    proof: {
      to: "Tomas Berg",
      role: "Head of Support, Larkspur Hotels",
      cards: [
        card(
          "New AI assistant",
          "Our assistant now answers 4,000 guest questions a week.",
          "Their news page, 9 Dec",
        ),
        card(
          "Checking by hand",
          "You will check the assistant's answers by hand each morning.",
          "Their job post, 18 Dec",
        ),
      ],
      lines: [
        "Hi Tomas,",
        "Your assistant now answers about 4,000 guest questions a week.",
        "Your job post says someone will check those answers by hand each morning.",
        "Fernlight replays each answer step by step, so that check takes minutes.",
      ],
    },
    example: {
      request: "fernlight.example. I want my first ten customers.",
      rows: [
        row("Larkspur Hotels", "Assistant now answers 4,000 questions a week", "Best match"),
        row("Harbor Health", "Hiring someone to check AI answers", "Best match"),
        row("Kestrel Travel", "Added an AI agent to live chat", "Best match"),
      ],
      draftLabel: "Example first email",
      draft:
        "Hi Tomas, your job post says someone will check your assistant's answers by hand each morning. Fernlight replays each answer step by step, so that takes minutes. Want to see it on ten of your own?",
    },
  },
  job_seeker: {
    hero: {
      title: "Get the job that fits you",
      lede: "Say the role you want. We find companies hiring for it and help you write to the right person.",
      placeholder: "Say the role you want and where",
      empty: "Say the role you want first.",
      cta: "Find jobs for me",
    },
    tagline: "From your resume to an offer",
    chips: ["Researched", "Contacted", "Responded", "Interviewing"],
    proof: {
      to: "Mara Lindqvist",
      role: "Design Lead, Quayside Tools",
      cards: [
        card(
          "The work",
          "You will redesign our booking page with one engineer.",
          "Job post, 16 Dec",
        ),
        card("How to apply", "Show us one project, not ten.", "Careers page"),
      ],
      lines: [
        "Hi Mara,",
        "Your post says the intern will redesign the booking page with one engineer.",
        "Last spring I redesigned a clinic booking app in a team of three.",
        "You ask for one project, so I am sending only that one.",
      ],
    },
    example: {
      request:
        "Final year design student in Lahore. First product design internship, remote or Lahore.",
      rows: [
        row(
          "Product design intern",
          "Quayside Tools. Booking page work, same as your project",
          "Fits",
        ),
        row("Design intern, mobile", "Juniper Pay. Asks for user tests, you ran two", "Fits"),
        row("UX intern", "Saffron Health. Clinic software, remote", "Fits"),
      ],
      draftLabel: "Example first note",
      draft:
        "Hi Mara, you ask for one project, so here is mine. I redesigned a clinic booking app in a team of three. Could I walk you through it?",
    },
  },
  meet_people: {
    hero: {
      title: "Meet the people you admire",
      lede: "Say who. We find the right people and help you write a message worth answering.",
      placeholder: "Say who you want to meet and why",
      empty: "Say who you want to meet first.",
      cta: "Find people for me",
    },
    tagline: 'From "I wish I knew them" to a real reply',
    chips: ["Found", "Contacted", "Replied"],
    proof: {
      to: "Ines Calder",
      role: "Founder, Saltmarsh Carbon",
      cards: [
        card(
          "A problem you know",
          "We spend two days a week cleaning sensor data.",
          "Their talk, 14 Nov",
        ),
        card(
          "Open to talk",
          "Happy to hear from data people who care about soil.",
          "Their website",
        ),
      ],
      lines: [
        "Hi Ines,",
        "In your November talk you said your team spends two days a week cleaning sensor data.",
        "I am a data engineer and have worked on that problem for five years.",
        "Your site says you are happy to hear from data people.",
      ],
    },
    example: {
      request: "Founders working on climate. I am a data engineer and want to learn.",
      rows: [
        row("Ines Calder", "Founder, Saltmarsh Carbon", "Open to talk"),
        row("Daniel Osei", "Founder, Brightgrid", "Open to talk"),
        row("Mei Tanaka", "Co-founder, Tidal Loop", "Open to talk"),
      ],
      draftLabel: "Example first message",
      draft:
        "Hi Ines, you said your team spends two days a week cleaning sensor data. I have worked on that problem for five years. Could we talk for twenty minutes?",
    },
  },
  explore: {
    hero: {
      title: "Know a market before the others",
      lede: "Name a market. We map its companies and people and show what is changing.",
      placeholder: "Name an industry you want to understand",
      empty: "Name an industry first.",
      cta: "Map this market",
    },
    tagline: "From a question to a clear picture",
    chips: ["Industries", "Companies", "People", "What is changing"],
    proof: {
      to: "Farah Nadeem",
      role: "Head of Growth, Clearwell Clinics",
      cards: [
        card(
          "Where new companies start",
          "Many new health companies this year work on remote monitoring.",
          "Company websites",
        ),
        card(
          "How they pay",
          "From September, clinics pay for each patient watched.",
          "Clearwell pricing page",
        ),
      ],
      lines: [
        "Hi Farah,",
        "Many new health companies this year work on remote monitoring.",
        "Your clinics moved to paying per patient in September.",
        "I work in marketing and want to understand what is really growing.",
      ],
    },
    example: {
      request: "Health tech. Which parts are growing?",
      rows: [
        row("Clearwell Clinics", "Remote monitoring, pays per patient", "New"),
        row("Pulsebridge", "Remote monitoring, sells to clinics", "New"),
        row("Saffron Health", "Clinic software", "New"),
      ],
      draftLabel: "Example first question",
      draft:
        "Hi Farah, your clinics moved to paying per patient in September. I want to understand what is really growing. What changed for you?",
    },
  },
};

export const NAV_LINKS = [
  { href: "/#how", label: "How it works" },
  { href: "/#features", label: "Features" },
  { href: "/#connectors", label: "Connectors" },
  { href: "/#who", label: "Who it is for" },
  ...(FEATURES.pricing ? [{ href: "/#pricing", label: "Pricing" }] : []),
  { href: "/#faq", label: "FAQ" },
];

export const REPO_URL = "https://github.com/Introlee";

export const SOCIAL_LINKS = [
  { href: "https://www.linkedin.com/company/introlee/", label: "LinkedIn" },
  { href: "https://x.com/the_introlee", label: "X" },
  { href: "https://www.instagram.com/the_introlee/", label: "Instagram" },
];

export const HERO = {
  badge: "Open source",
  badgeNote: "Free to start, no card",
  titleTop: "Get an intro,",
  titleBottom: "not a dead end.",
};

export const SEARCH: Record<LandingPipeline, { icon: string; samples: string[] }> = {
  founder: {
    icon: "building",
    samples: [
      "fernlight.example",
      "Testing tools for AI assistants",
      "Booking software for small clinics",
    ],
  },
  job_seeker: {
    icon: "briefcase",
    samples: [
      "Product design internship, remote or Lahore",
      "Backend engineer roles at climate startups",
      "Junior data analyst job in Dubai",
    ],
  },
  meet_people: {
    icon: "users",
    samples: [
      "Founders working on climate. I want to learn",
      "Design leads at developer tool companies",
      "A mentor who moved from support into product",
    ],
  },
  explore: {
    icon: "compass",
    samples: ["Health tech", "Developer tools", "Logistics software in the Gulf"],
  },
};

/** Hiring boards and threads the research reads. Marks belong to their owners. */
export const SOURCES = [
  { label: "Greenhouse", logo: "/logos/sources/greenhouse.png" },
  { label: "Lever", logo: "/logos/sources/lever.png" },
  { label: "Ashby", logo: "/logos/sources/ashby.png" },
  { label: "Workday", logo: "/logos/sources/workday.png" },
  { label: "iCIMS", logo: "/logos/sources/icims.png" },
  { label: "Workable", logo: "/logos/sources/workable.svg" },
  { label: "SmartRecruiters", logo: "/logos/sources/smartrecruiters.png" },
  { label: "Recruitee", logo: "/logos/sources/recruitee.png" },
  { label: "Hacker News", logo: "/logos/sources/hackernews.svg" },
];

export const STEPS = [
  {
    id: "profile",
    icon: "user",
    title: "Tell us once",
    body: "Upload a resume or type two sentences. We turn it into rows you check before anything is saved.",
  },
  {
    id: "match",
    icon: "target",
    title: "See who fits",
    body: "Companies and open roles, ranked with a fit score and the reasons behind it.",
  },
  {
    id: "research",
    icon: "search",
    title: "Read the research",
    body: "What they do, who is hiring and what changed. Sourced facts link to the page they came from.",
  },
  {
    id: "write",
    icon: "pen",
    title: "Review the draft",
    body: "One short message built from a real fact. You edit it, then send it from your own Gmail.",
  },
  {
    id: "track",
    icon: "kanban",
    title: "Keep track",
    body: "Stages, replies and follow-ups in one place. A reply stops the follow-ups.",
  },
] as const;

export type StepId = (typeof STEPS)[number]["id"];

export const STATS = [
  { value: "0-100", label: "Fit score worked out by plain rules, with every part shown" },
  { value: "4", label: "Ways in: a job, customers, people or a market" },
  {
    value: "0",
    label: "Emails sent before you approve them, unless you turn on automatic sending",
  },
];

export const CONNECTORS = [
  {
    name: "Gmail",
    event: "Draft saved to your Gmail, ready to send",
    logo: "/logos/gmail.svg",
    how: "Sign in with Google",
    body: "Save drafts, send or schedule from your own address, and notice replies and bounces.",
  },
  {
    name: "Apollo",
    event: "3 contacts found at Larkspur Hotels",
    logo: "/logos/apollo.svg",
    how: "Connect your account",
    body: "Look up contacts at a company with your own Apollo account.",
  },
  {
    name: "Hunter",
    event: "tomas@larkspur.example checked and verified",
    logo: "/logos/hunter.png",
    how: "Connect your account",
    body: "Find and check email addresses before you write to them.",
  },
  {
    name: "Prospeo",
    event: "Second source found the missing address",
    logo: "/logos/prospeo.svg",
    how: "Connect your account",
    body: "A second source for addresses when the first one has nothing.",
  },
];

export const OWN_AI = {
  name: "Your own AI account",
  event: "Draft written on your own account",
  body: "Already pay for an AI service? Drafts can run on it. You do not need one to start.",
};

export const TRUST = [
  {
    icon: "shield",
    title: "You say yes first",
    body: "Sending is manual unless you turn on automatic mode. It covers first messages only, under strict rules, and logs each one.",
  },
  {
    icon: "link",
    title: "No made up facts",
    body: "A checker rejects drafts with numbers or praise the evidence does not support.",
  },
  {
    icon: "mail",
    title: "Headers, not your inbox",
    body: "To spot replies and bounces we read message headers. We do not read message bodies for tracking.",
  },
  {
    icon: "x",
    title: "Never contact list",
    body: "Block an address or a whole domain. No goal of yours will email it.",
  },
  {
    icon: "lock",
    title: "Your accounts stay yours",
    body: "What you connect is stored encrypted, never shown again and used only for your requests.",
  },
  {
    icon: "trash",
    title: "Leave when you like",
    body: "Delete your account from Settings. Reset what we learned from your ratings at any time.",
  },
];

export const FAQ = [
  {
    q: "Will anything be sent without me?",
    a: "No, unless you turn on automatic sending. It is off by default, covers first messages only, needs strong evidence and a trusted address, and every decision is logged in Settings.",
  },
  {
    q: "Where do the facts come from?",
    a: "Public sources: company websites, hiring boards, news and public profile pages. Sourced facts keep a link to the page, and gaps are shown as gaps.",
  },
  {
    q: "Which email address do the messages come from?",
    a: "Your own Gmail. You connect it once, and you can disconnect it at any time. Without Gmail you can still copy a draft and send it yourself.",
  },
  {
    q: "What if an email address is a guess?",
    a: "It is labelled as a guess. Each address shows whether it was published, verified, accept-all, unverified or guessed. A bounced address is not used again.",
  },
  {
    q: "Do I need any other accounts?",
    a: "No. You can search, write and copy messages without any. Gmail is only for sending from Introlee, and Apollo and Hunter can find more email addresses if you already use them.",
  },
  {
    q: "Is it really free to start?",
    a: FEATURES.pricing
      ? "Yes, and no card is needed. Every month you get 5 message drafts, 3 company researches and 3 searches of each kind for free. If you need more, buy a credit pack once or get Pro. The code is public, so you can also run it yourself."
      : "Yes, and no card is needed. The code is public, so you can read how it works or run it yourself.",
  },
];
