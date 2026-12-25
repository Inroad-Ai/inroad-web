import { answer, bold, button, count, itemRow, join, small } from "./chat-facts";
import type { AskFacts } from "./chat-facts";
import type { Answer, ChatButton } from "./chat-types";
import { allChanges, changesStore, sinceFriday } from "./own-changes";
import { MARKET, PER_PATIENT, PER_PATIENT_MONTHS } from "./own-market";

export const toBrief = (text: string): ChatButton =>
  button("Add this to my brief", "plus", { kind: "brief", text: text.replace(/<\/?b>/g, "") });
export const openMap = button("Open the market map", "map", { kind: "page", page: "mmap" });
const openChanges = button("See what changed", "clock", { kind: "page", page: "changes" });

/** Who pays, for the parts of the market where a page or a person told us. */
const PAYERS: Record<string, { say: string; steps: string[] }> = {
  "Remote monitoring": {
    say: `${bold("Clinics")} pay for remote monitoring, not patients. 9 of the 14 companies on your list charge the clinic for each patient.`,
    steps: ["Read 14 price pages", "Read what Farah Nadeem said"],
  },
  "Clinic software": {
    say: `${bold("Clinics")} pay for clinic software. Northbay Records charges by the month, and Quill Notes now charges for each visit.`,
    steps: ["Read their price pages"],
  },
  "Mental health": {
    say: `${bold("Employers")} pay for mental health, not patients. Stillwater Mind said it on 1 January.`,
    steps: ["Read their press release", "Read your 14 companies"],
  },
};
export const payerKnown = (part: string) => part in PAYERS;

function whoPays({ q, about, talk, work }: AskFacts): Answer | null {
  if (!/who pays|pays? for/.test(q)) return null;
  const named = (text: string) =>
    MARKET.find((entry) => text.toLowerCase().includes(entry.name.toLowerCase()));
  const part =
    named(`${q} ${about}`) ??
    (/mental/.test(q) ? named("mental health") : named(talk)) ??
    MARKET[0];
  if (!part) return null;
  const list = {
    title: part.name,
    rows: work.items.filter((item) => item.sub === part.name).map(itemRow),
  };
  const payer = PAYERS[part.name];
  if (!payer)
    return answer(
      `I do not know yet who pays for ${bold(small(part.name))}. No page we read says it. Ask one of these companies.`,
      { steps: [`Read the pages of ${part.name}`], known: false, list, buttons: [openMap] },
    );
  return answer(payer.say, {
    steps: payer.steps,
    list,
    buttons: [toBrief(payer.say), openMap],
    followUps: part.name === "Remote monitoring" ? ["Compare two price models"] : [],
  });
}

/** Questions about prices and who pays. */
export function priceAnswer(facts: AskFacts): Answer | null {
  const { q } = facts;
  const payer = whoPays(facts);
  if (payer) return payer;
  if (!/price|charge|per patient|two ways|models/.test(q)) return null;
  if (/chart|month|over time/.test(q))
    return answer(
      `${bold("9 of the 14")} companies on your list charge for each patient now. In August it was two.`,
      {
        steps: ["Read 14 price pages", "Compared them with older copies"],
        chart: {
          title: "Companies that charge for each patient",
          bars: PER_PATIENT.map((value, index) => ({
            name: PER_PATIENT_MONTHS[index] ?? "",
            value,
            total: 14,
          })),
        },
        buttons: [
          toBrief(
            "9 of the 14 companies on our list charge for each patient now. In August it was two.",
          ),
          openChanges,
        ],
      },
    );
  if (/compare|models|two/.test(q))
    return answer(
      `${bold("For each patient")} is winning: 9 of the 14 companies on your list. Clinics like it because they pay only for what they use.`,
      {
        steps: ["Read 14 price pages", "Read what Farah Nadeem said"],
        table: {
          title: "Two price models",
          head: ["", "For each patient", "By the month"],
          rows: [
            ["Companies", "9 of 14", "3 of 14"],
            ["Clinics pay", "When a patient is watched", "Every month"],
            ["Example", "Clearwell Clinics", "Northbay Records"],
          ],
        },
        buttons: [
          toBrief(
            "9 of the 14 companies on our list charge for each patient, 3 of 14 by the month.",
          ),
        ],
      },
    );
  const changed = sinceFriday(allChanges(changesStore.get())).filter(
    (change) => change.what === "Price",
  );
  return answer(
    `${bold(count(changed.length, "company", "companies"))} changed ${changed.length === 1 ? "its" : "their"} price: ${join(changed.map((change) => change.company))}.`,
    {
      steps: ["Read 14 price pages", "Compared them with our last copy"],
      table: {
        title: "Price changes",
        head: ["Company", "Before", "Now"],
        rows: changed.map((change) => [change.company, change.before, change.now]),
      },
      buttons: [openChanges],
      followUps: ["Compare two price models", "Show price changes as a chart"],
    },
  );
}
