import type { JourneyId } from "@/lib/api-client/pending-paths";

export type LandingPipeline = Exclude<JourneyId, "general">;

export const HERO_NOTE =
  "Free to start. No card. Nothing is sent unless you approve it or turn on automatic sending.";

interface PipelineCopy {
  hero: { title: string; lede: string; placeholder: string; cta: string };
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
        row("Larkspur Hotels", "Assistant now answers 4,000 questions a week", "Strong"),
        row("Harbor Health", "Hiring someone to check AI answers", "Strong"),
        row("Kestrel Travel", "Added an AI agent to live chat", "Strong"),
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

export const POINTS = [
  { icon: "clock", title: "See it happen", body: "Follow each search step by step while we read." },
  { icon: "link", title: "Proof you can check", body: "Open the page our facts came from." },
  {
    icon: "shield",
    title: "You say yes first",
    body: "We write drafts. You read, change and send.",
  },
  {
    icon: "pen",
    title: "In your own words",
    body: "Type what you want in a sentence or two. We ask a little more only if we need it.",
  },
];
