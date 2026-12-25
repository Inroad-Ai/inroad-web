import { answer, bold, button, itemRow, join, readList, small } from "./chat-facts";
import type { AskFacts } from "./chat-facts";
import type { Answer } from "./chat-types";
import { NEXT_TEXT } from "./own-brief";
import { SKILLS } from "./own-skills";

const PORTFOLIO = `Hamza Raza
Final year design student, Lahore. Free from 1 June.

A clinic booking app, spring 2026
The problem: older patients could not find a free day.
What I did: I drew the screens and ran two rounds of tests with 12 patients.
What went wrong: 6 of 12 patients missed my first date picker.
What changed: I redrew three screens. In the second round they found it.

What I would do differently
Test the date picker on paper first.

Tools: Figma, paper, basic HTML.`;

function findTopics(facts: AskFacts): Answer | null {
  const { q } = facts;
  if (/charge|price|cost|big team/.test(q))
    return answer(
      `You charge ${bold("$49 a month for each AI agent")}, not for each person. So a team of 90 with one agent still pays $49. Say that first, because big teams expect to pay for each person.`,
      {
        steps: ["Read your pricing page", "Read what Priya Raman asked"],
        list: {
          title: "What people pay you",
          rows: [
            { name: "One agent", why: "$49 a month" },
            { name: "Two agents, like Saltbox Retail", why: "$98 a month" },
          ],
        },
        buttons: [button("Open the answer to Priya", "edit", { kind: "page", page: "reply" })],
        followUps: ["Is my answer too long?"],
      },
    );
  if (/for my site|good example|why does this matter|my website/.test(q))
    return answer(
      /example/.test(q)
        ? "A good example: “You had read our refund page. Nobody else did.” Nora Fields, Saltbox Retail. It names a person, a company and one real thing."
        : /write/.test(q)
          ? "Try this: “See what your AI agent said, step by step. Shops like Saltbox Retail find wrong answers in minutes.” Ask Nora before you use the name."
          : "People who get your email look at your website next. If it names no customer, they have only your word for it.",
      {
        steps: ["Read your website"],
        buttons: [button("Open the website report", "globe", { kind: "page", page: "site" })],
      },
    );
  return null;
}

function jobTopics(facts: AskFacts): Answer | null {
  const { q, work } = facts;
  if (/(write|help).*(portfolio|page)|portfolio page/.test(q))
    return answer(
      `Here is a first page, made only from your resume and your project notes:\n${PORTFOLIO}`,
      {
        steps: ["Read your resume", "Read your project notes"],
        buttons: [
          button("Download the page", "dl", {
            kind: "file",
            name: "My portfolio page.txt",
            text: PORTFOLIO,
          }),
          button("Copy this text", "copy", { kind: "copy", text: PORTFOLIO }),
          button("Remind me to put it online", "plus", {
            kind: "tasks",
            tasks: [
              {
                title: "Put my portfolio page online",
                about: "The text is ready",
                due: "Tomorrow",
              },
            ],
          }),
        ],
        followUps: ["Which job should I send first?"],
      },
    );
  const skill = SKILLS.find((entry) =>
    q.includes(
      { "Design system work": "design system" }[entry.name] ??
        entry.name.toLowerCase().split(" ")[0] ??
        "-",
    ),
  );
  if (skill && /need|ask|worth|which|want|learn/.test(q)) {
    const missing = work.items.filter((item) => item.missing === (skill.missing ?? skill.name));
    const later = skill.jobs <= 3;
    return answer(
      `${later && /worth/.test(q) ? `${bold("Not now.")} Only ` : ""}${bold(`${skill.jobs} of your ${work.items.length} jobs`)} ask for ${skill.name === "Portfolio link" ? "a portfolio link" : small(skill.name)}. ${missing.length ? `It is the one thing you miss at ${join(missing.map((item) => item.name))}.` : "You already show it."} ${later ? "Learn it later, other things open more jobs." : (skill.advice ?? "")}`.trim(),
      {
        steps: [readList(facts), "Compared them with your resume"],
        ...(missing.length
          ? { list: { title: "Jobs that miss it", rows: missing.map(itemRow) } }
          : {}),
        buttons: [button("See what jobs ask for", "bars", { kind: "page", page: "asks" })],
        followUps:
          skill.name === "Portfolio link"
            ? ["Help me write the page"]
            : skill.shown
              ? []
              : ["Which jobs need a portfolio?"],
      },
    );
  }
  if (/skill|\bmiss|learn/.test(q) && !/missing in/.test(q))
    return answer(
      `Three things come up that your resume does not show: ${join(SKILLS.filter((entry) => !entry.shown).map((entry) => bold(small(entry.name))))}.`,
      {
        steps: [readList(facts), "Compared them with your resume"],
        chart: {
          title: "Asked for in your jobs",
          bars: SKILLS.map((entry) => ({ name: entry.name, value: entry.jobs, total: 14 })),
        },
        buttons: [button("See what jobs ask for", "bars", { kind: "page", page: "asks" })],
        followUps: ["Help me write the page", "Is motion design worth it?"],
      },
    );
  return null;
}

function meetTopics(facts: AskFacts): Answer | null {
  const { q, items, work } = facts;
  const [first, second] = items;
  if (/share|in common|knows? whom|who knows/.test(q)) {
    if (/whom|who knows/.test(q) || !first) {
      const known = work.items.filter((item) =>
        ["Met", "Call booked", "Answered"].includes(item.stage ?? ""),
      );
      return answer(
        `You are closest to ${join(known.slice(0, 3).map((item) => bold(item.name)))}. Hana also knows Mei Tanaka.`,
        {
          steps: [readList(facts), "Looked for shared talks and teams"],
          list: { title: "You already talk to them", rows: known.map(itemRow) },
          buttons: [button("Open the picture", "flow", { kind: "page", page: "links" })],
        },
      );
    }
    return answer(
      second
        ? `${bold(first.name)} and ${bold(second.name)}: they spoke at the same event in May. ${first.name}: ${small(first.why)}. ${second.name}: ${small(second.why)}.`
        : `You and ${bold(first.name)}: ${small(first.fit)}. ${first.why}.`,
      {
        steps: [`Read ${join(items.map((item) => item.name))}`, "Compared them with your website"],
        buttons: [button("Open the picture", "flow", { kind: "page", page: "links" })],
        followUps: second ? [] : [`What can I offer ${first.name}?`],
      },
    );
  }
  if (first && /offer|help|bring/.test(q))
    return answer(
      `Offer ${bold(first.name)} two hours a month with sensor data. ${first.why}, and you did this for five years. Say it in one line and ask nothing back.`,
      {
        steps: [`Read ${first.name}`, "Read your introduction"],
        buttons: [
          button(`Open ${first.name}`, "right", { kind: "item", name: first.name }),
          button("Open your introduction", "user", { kind: "page", page: "intro" }),
        ],
      },
    );
  return null;
}

function reportSlides(): Answer {
  const slides = [
    "1. The growth is in watching patients between visits. 14 of 41 new companies do it.",
    "2. Clinics pay for each patient. Nine of 14 charge this way, up from two in September.",
    `3. What we do next. ${NEXT_TEXT}`,
  ];
  const text = slides.join("\n");
  return answer(`Three slides, one idea on each:\n${text}`, {
    steps: ["Read your market map", "Read your brief"],
    buttons: [
      button("Download the slides as text", "dl", { kind: "file", name: "Three slides.txt", text }),
      button("Open your brief", "file", { kind: "page", page: "brief" }),
    ],
  });
}

export const TOPIC_ANSWERS: Record<string, (facts: AskFacts) => Answer | null> = {
  find: findTopics,
  job: jobTopics,
  meet: meetTopics,
};
export { reportSlides };
