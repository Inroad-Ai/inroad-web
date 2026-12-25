import { DATA, INFO } from "./data";
import { address, line, proof } from "./draft-parts";
import type { Draft, Item, PipelineKey } from "./types";

const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "");

export const nobodyFound = (item: Item) =>
  !item.person || ["Not found", "Not listed"].includes(item.person);

const MAP_PEOPLE: Record<string, string> = {
  "Clearwell Clinics": "Farah Nadeem",
  Pulsebridge: "Omar Haddad",
  "Saffron Health": "Aisha Noor",
  "Stillwater Mind": "Tess Moran",
  "Copper Pharmacy": "Rhea Kapoor",
  "Fairline Cover": "Martin Vale",
  "Hearth Care": "Vera Lund",
  "Lumen Sleep": "Ida Holm",
  "Quill Notes": "Ben Achieng",
  "Northbay Records": "Carla Dunn",
  "Kindred Line": "Mina Soto",
  "Parcel Rx": "Theo Grant",
  "Beacon Heart": "Sam Okoro",
  "Evergreen Plan": "Lotte Brandt",
};
/** Who answers questions at a company on the market map. */
export const personAt = (company: string) => MAP_PEOPLE[company] ?? "";
/** The company of somebody we ask on the market map. */
export const companyOf = (person: string) =>
  Object.keys(MAP_PEOPLE).find((company) => MAP_PEOPLE[company] === person) ?? "";

function findDraft(item: Item): Draft {
  const known = !nobodyFound(item);
  const to = known ? (item.person ?? item.name) : item.name;
  return {
    ...address({
      to,
      role: known ? `Support, ${item.name}` : item.sub,
      email: known ? `${slug(to.split(" ")[0] ?? "")}@${slug(item.name)}.example` : "",
      state: known && item.emailState !== "Not public" ? "Published" : "Not public",
    }),
    greeting: known ? `Hi ${to.split(" ")[0]},` : `Hello ${item.name} team,`,
    subject: item.why,
    groups: [
      {
        title: `What we saw at ${item.name}`,
        proofs: [proof("C1", "Why now", item.why, "Their website")],
      },
      {
        title: "What you say",
        proofs: [
          proof(
            "F1",
            "Your product",
            "See every step an agent took, then fix it in minutes.",
            "Your home page",
          ),
          proof("F2", "Your tools", "Works with Zendesk and Intercom.", "Your integrations page"),
        ],
      },
    ],
    body: [
      line(`I read about your support team this week: ${lower(item.why)}.`, "C1"),
      line(
        "When an AI agent answers customers, somebody has to know which answers were wrong.",
        "C1",
      ),
      line(
        "Fernlight replays every step the agent took, so your team sees where it went off and can fix it in minutes.",
        "F1",
      ),
      line("It works with Zendesk and Intercom, and setting it up takes one login.", "F2"),
      line("Would a list of the ten weakest answers from last week be useful to you?"),
    ],
    short: [
      line(`I read about your support team this week: ${lower(item.why)}.`, "C1"),
      line("Fernlight shows every step behind each answer.", "F1"),
      line("Would a list of the ten weakest be useful?"),
    ],
    leftOut: {
      text: `${item.name} is on two other lists.`,
      reason: "Left out. It says nothing about them.",
    },
  };
}

function jobDraft(item: Item): Draft {
  const known = !nobodyFound(item);
  const to = known ? (item.person ?? item.name) : item.name;
  const role = item.role ?? item.sub;
  return {
    ...address({
      to,
      role: `${role}, ${item.name}`,
      email: known ? `${slug(to.split(" ")[0] ?? "")}@${slug(item.name)}.example` : "",
      state: known ? "Published" : "Not public",
    }),
    greeting: known ? `Hi ${to.split(" ")[0]},` : `Hello ${item.name} team,`,
    subject: `${role}, one project`,
    groups: [
      { title: "What the job asks", proofs: [proof("J1", "Why it fits", item.why, "Job post")] },
      {
        title: "What you have done",
        proofs: [
          proof("Y1", "Your proof", "Two rounds of tests with 12 patients.", "Your resume, page 1"),
          proof(
            "Y2",
            "Your project",
            "Redesigned a clinic booking app in a team of three.",
            "Your resume, page 1",
          ),
        ],
      },
    ],
    body: [
      line(
        `I am writing about your ${lower(role)} place. What caught my eye: ${lower(item.why)}.`,
        "J1",
      ),
      line("Last spring I redesigned a clinic booking app in a team of three.", "Y2"),
      line(
        "I tested it twice with 12 patients. Six of them missed the first date picker, so we changed it.",
        "Y1",
      ),
      ...(item.missing && item.missing !== "Nothing"
        ? [
            line(
              `I have not done much ${lower(item.missing)} yet, and I would like to learn it with you.`,
              "J1",
            ),
          ]
        : []),
      line("Could I show you the before and after in fifteen minutes?"),
    ],
    short: [
      line(`I am writing about your ${lower(role)} place.`, "J1"),
      line("I tested a clinic booking app with 12 patients and fixed what they missed.", "Y1"),
      line("Could I show you?"),
    ],
    leftOut: { text: "Your grades.", reason: "Left out. The post does not ask for them." },
  };
}

function meetDraft(item: Item): Draft {
  const first = item.name.split(" ")[0] ?? item.name;
  const company = item.sub.split(", ")[1] ?? item.sub;
  const byMail = item.way === "Email";
  return {
    ...address({
      to: item.name,
      role: item.sub,
      email: byMail ? `${slug(first)}@${slug(company)}.example` : "",
      state: byMail ? "Published" : "Not public",
    }),
    subject: `A question about ${company}`,
    groups: [
      {
        title: `What we know about ${first}`,
        proofs: [proof("P1", item.fit, item.why, "Their posts")],
      },
      {
        title: "About you",
        proofs: [
          proof(
            "Y1",
            "What you bring",
            "Data engineer. Five years with sensor data.",
            "You told us",
          ),
        ],
      },
    ],
    body: [
      line(
        `I have been reading what you share about ${company}, and one thing stayed with me: ${lower(item.why)}.`,
        "P1",
      ),
      line(
        "I am a data engineer in Karachi and have worked with sensor data for five years.",
        "Y1",
      ),
      line(
        "I am looking for people who build something for the climate, to learn how they started.",
        "Y1",
      ),
      line("If numbers from sensors ever give you trouble, I am happy to look at them with you."),
      line("Could I ask you three questions, by message or in a short call?"),
    ],
    short: [
      line(`I have been reading what you share about ${company}.`, "P1"),
      line("I have worked with sensor data for five years.", "Y1"),
      line("Could I ask you three questions?"),
    ],
    leftOut: {
      text: `How much money ${company} raised.`,
      reason: "Left out. You want to learn, not to sell.",
    },
  };
}

function mapDraft(item: Item): Draft {
  const to = personAt(item.name) || item.name;
  return {
    ...address({
      to,
      role: item.name,
      email: `${slug(to.split(" ")[0] ?? "")}@${slug(item.name)}.example`,
      state: "Published",
    }),
    subject: "One question for a short brief",
    groups: [
      {
        title: "What the market shows",
        proofs: [
          proof("M1", item.fit, item.why, "Their website"),
          proof(
            "M2",
            "What others do",
            "9 of 14 companies now charge clinics for each patient.",
            "Our count, with 14 links",
          ),
        ],
      },
      {
        title: "About you",
        proofs: [
          proof(
            "Y1",
            "Why you ask",
            "Works in marketing. Wants to know what is growing.",
            "You told us",
          ),
        ],
      },
    ],
    body: [
      line(
        `${item.name} is one of 14 companies I follow in health tech. My note about you says: ${lower(item.why)}.`,
        "M1",
      ),
      line("Nine of the 14 now charge clinics for each patient.", "M2"),
      line("I work in marketing and write a short brief about where this is going.", "Y1"),
      line("I would rather hear it from you than guess from a website.", "Y1"),
      line("What do you see changing for you this year?"),
    ],
    short: [
      line(`My note about ${item.name} says: ${lower(item.why)}.`, "M1"),
      line("What do you see changing for you this year?"),
    ],
    leftOut: {
      text: `${item.name} has open jobs.`,
      reason: "Left out. It is not part of your question.",
    },
  };
}

const FIRST = { find: findDraft, job: jobDraft, meet: meetDraft, map: mapDraft };

/** A first message built only from what the list knows about somebody. */
export const plainDraft = (pipeline: PipelineKey, item: Item): Draft => FIRST[pipeline](item);

/** One polite reminder for a message that got no answer. */
export function reminderDraft(pipeline: PipelineKey, item: Item): Draft {
  const first = plainDraft(pipeline, item);
  const word = INFO[pipeline].draftWord;
  return {
    ...first,
    subject: `Re: ${item.role ?? item.why}`,
    groups: [
      {
        title: "What happened so far",
        proofs: [
          proof(
            "S1",
            `Your first ${word}`,
            `${item.newest ? `Sent on ${item.newest}. ` : ""}No answer yet.`,
            "What you sent",
          ),
          proof(
            "S2",
            "Why you wrote",
            item.why,
            first.groups[0]?.proofs[0]?.source ?? "Their website",
          ),
        ],
      },
    ],
    body: [
      line(
        `I sent you a ${word} a few days ago and know how full a week can get. This is the only reminder.`,
        "S1",
      ),
      line(`I wrote because of one thing: ${lower(item.why)}.`, "S2"),
      line(
        "Is it worth ten minutes to you? If not, a short no is fine, and I will leave you in peace.",
      ),
    ],
    short: [
      line(`Did my ${word} from last week reach you?`, "S1"),
      line("If it is not for you, a short no is fine."),
    ],
    leftOut: { text: "How often they opened it.", reason: "Left out. Nobody likes to hear that." },
  };
}

export const itemNamed = (pipeline: PipelineKey, name: string) =>
  DATA[pipeline].items.find((item) => item.name === name);
