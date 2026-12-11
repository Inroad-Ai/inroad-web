import { HIRING_TEXT, type Company, type JourneyKey, type Person } from "@/lib/workspace/types";
import { ALL_COMPANIES, suggestedPeopleFor } from "@/lib/workspace/fixtures";
import { HOME_ROWS } from "@/lib/workspace/fixtures/home";

import type { AskAnswer, AskItem } from "./types";

export interface AskContext {
  journey: JourneyKey;
  goal: string | null;
}

/** Starter questions, per journey, shown as chips on an empty conversation. */
export const ASK_STARTERS: Record<JourneyKey, string[]> = {
  job_seeker: [
    "Which companies fit me best this week?",
    "Find 10 more companies like Ledgerline",
    "Draft a note to my top contact",
    "What changed since yesterday?",
    "How can I improve my profile?",
  ],
  founder: [
    "Which clinics should I contact first?",
    "Find 10 more clinics like my best customer",
    "What changed at my competitors?",
    "Draft a note to the best buyer",
  ],
  explore: [
    "What is moving in climate tech?",
    "Find 10 more companies in grid storage",
    "Who are the people to follow?",
    "Which companies should I save?",
  ],
  meet_people: [
    "Who is worth meeting?",
    "Draft an introduction request",
    "Find 5 more people who could help",
    "What changed since yesterday?",
  ],
};

const CONTEXT_OF: Record<JourneyKey, Company["context"][]> = {
  job_seeker: ["job"],
  founder: ["customer", "competitor"],
  explore: ["explore"],
  meet_people: ["job"],
};

const has = (q: string, ...words: string[]) => words.some((w) => q.includes(w));

function companyItem(c: Company): AskItem {
  const hiring =
    c.hiring.level === "unknown"
      ? ""
      : `${HIRING_TEXT[c.hiring.level]}${c.hiring.detail ? ` ${c.hiring.detail}` : ""}. `;
  const score = c.score ? `Fit ${c.score}. ` : "";
  return {
    title: c.name,
    sub: `${score}${hiring}${c.reasons[0]?.text ?? c.oneLiner}`,
    href: `/companies/${c.id}`,
    source: c.reasons[0]?.source ?? "public",
  };
}

function personItem(p: Person): AskItem {
  return {
    title: p.name,
    sub: `${p.headline}. ${p.why[0]?.text ?? ""}`.trim(),
    href: `/contacts/${p.id}`,
    source: p.why[0]?.source ?? "public",
  };
}

/**
 * A deterministic answer built only from what is already in the workspace, with a source on
 * every item. In test mode that is the sample data. The same question always gives the same answer.
 */
export function answerQuestion(question: string, ctx: AskContext): AskAnswer {
  const q = question.toLowerCase();
  const companies = ALL_COMPANIES.filter((c) => CONTEXT_OF[ctx.journey].includes(c.context));
  const people = suggestedPeopleFor(ctx.journey);
  const followUps = ASK_STARTERS[ctx.journey].filter((s) => s.toLowerCase() !== q).slice(0, 3);

  if (
    has(
      q,
      "find 1",
      "find 5",
      "find more",
      "more companies",
      "more clinics",
      "more people",
      "research each",
      "like ledgerline",
    )
  ) {
    return {
      blocks: [
        { kind: "text", text: "That is more than one step, so here is a plan before I start." },
        { kind: "plan", sentence: question.trim() },
      ],
      followUps,
    };
  }

  if (has(q, "draft", "write a note", "write to", "send", "email", "introduction request")) {
    const person = people[0];
    if (person) {
      const first = person.name.split(" ")[0];
      return {
        blocks: [
          {
            kind: "text",
            text: `I drafted a note to ${person.name}. Nothing is sent from here: you read it, edit it and send it from Review.`,
          },
          {
            kind: "approval",
            approval: {
              personId: person.id,
              personName: person.name,
              subject: `A note for ${first}`,
              preview: `Hi ${first}, ${person.why[0]?.text ?? person.headline}`,
            },
          },
        ],
        followUps,
      };
    }
  }

  if (has(q, "changed", "what is new", "what's new", "yesterday", "happen")) {
    return {
      blocks: [
        {
          kind: "text",
          text: "Here is what changed for your goal. Each line shows where it was read.",
        },
        {
          kind: "items",
          items: HOME_ROWS[ctx.journey].map((r) => ({
            title: r.title,
            sub: r.why,
            href: r.href,
            source: r.source,
          })),
        },
      ],
      followUps,
    };
  }

  if (has(q, "improve", "profile", "resume", "coach")) {
    return {
      blocks: [
        {
          kind: "text",
          text: "Your profile sets the fit scores. The coach reads it and suggests what to add, one question at a time.",
          source: "inferred",
        },
        {
          kind: "items",
          items: [
            { title: "Open the coach", sub: "Short check-ins about your profile.", href: "/coach" },
            {
              title: "Edit your profile",
              sub: "Story, projects, preferences and documents.",
              href: "/profile",
            },
          ],
        },
      ],
      followUps,
    };
  }

  if (has(q, "competitor", "pricing", "pricing page")) {
    const rivals = ALL_COMPANIES.filter((c) => c.context === "competitor");
    if (rivals.length > 0) {
      return {
        blocks: [
          {
            kind: "text",
            text: "These are the competitors you watch, with what each one says on its own site.",
          },
          { kind: "items", items: rivals.map(companyItem) },
        ],
        followUps,
      };
    }
  }

  if (has(q, "who", "people", "write", "talk", "meet", "intro", "mentor", "follow", "help")) {
    const top = people.slice(0, 3);
    return {
      blocks: [
        {
          kind: "text",
          text: "These people come with a reason that is more than a shared job title. I can draft a note for any of them. Nothing is sent until you approve it.",
        },
        { kind: "items", items: top.map(personItem) },
      ],
      followUps,
    };
  }

  if (
    has(q, "compan", "clinic", "customer", "fit", "hiring", "role", "save", "moving", "industry")
  ) {
    const top = [...companies].sort((a, b) => (b.score ?? 0) - (a.score ?? 0)).slice(0, 3);
    return {
      blocks: [
        {
          kind: "text",
          text: ctx.goal
            ? `Best matches for your goal, "${ctx.goal}":`
            : "Best matches from what Inroad has read so far:",
        },
        { kind: "items", items: top.map(companyItem) },
      ],
      followUps,
    };
  }

  return {
    blocks: [
      {
        kind: "text",
        text: "I answer from what Inroad has already found for your goal: companies, people and changes, each with its source. Try one of these.",
      },
    ],
    followUps: ASK_STARTERS[ctx.journey].slice(0, 4),
  };
}
