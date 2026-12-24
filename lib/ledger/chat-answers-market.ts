import { answer, bold, button, count, itemRow, join, small } from "./chat-facts";
import type { AskFacts } from "./chat-facts";
import { reportSlides } from "./chat-answers-topic";
import type { Answer, ChatButton } from "./chat-types";
import { allChanges, changesStore, unreadChanges } from "./own-changes";
import { MARKET, PER_PATIENT, PER_PATIENT_MONTHS } from "./own-market";

const TOTAL = MARKET.reduce((sum, part) => sum + part.companies, 0);
const toBrief = (text: string): ChatButton =>
  button("Add this to my brief", "plus", { kind: "brief", text: text.replace(/<\/?b>/g, "") });
const openMap = button("Open the market map", "map", { kind: "page", page: "mmap" });
const parts = (title: string, value: (part: (typeof MARKET)[number]) => number) => ({
  title,
  bars: MARKET.map((part) => ({
    name: part.name,
    value: value(part),
    total: Math.max(...MARKET.map(value)),
  })),
});

/** Questions about the market itself. */
export function marketAnswer(facts: AskFacts): Answer | null {
  const { q, about, work } = facts;
  if (/slides/.test(q)) return reportSlides();
  const text = `${q} ${about}`.toLowerCase();
  const part = MARKET.find((entry) => text.includes(entry.name.toLowerCase()));
  if (/fail|closed|stopped|went wrong/.test(q)) {
    const least = MARKET.at(-1);
    return answer(
      `I do not know who stopped. We count companies that start, not ones that close. What I can say: ${bold(least?.name ?? "")} did not grow since June.`,
      {
        steps: ["Compared your 5 parts"],
        known: false,
        buttons: [openMap],
        followUps: ["What is growing fastest?"],
      },
    );
  }
  if (/cost to start|need to start|small teams/.test(q)) {
    const young = work.items.filter((item) => Number(item.started) >= 2024);
    const say = `Small teams start in ${bold("clinic software")} and ${bold("remote monitoring")}. ${join(young.slice(0, 3).map((item) => `${item.name} (${item.people} people)`))} are young and small.`;
    return answer(
      `${say}${/cost/.test(q) ? " I do not know what it cost them. A founder could tell you." : ""}`,
      {
        steps: ["Read your 14 companies", "Checked when each one started"],
        list: {
          title: "Started since 2024",
          rows: young.map((item) => ({
            ...itemRow(item),
            why: `${item.people} people, ${item.started}`,
          })),
        },
        buttons: [toBrief(say), openMap],
      },
    );
  }
  if (/price|charge|pays?\b|per patient|two ways|models/.test(q)) {
    if (/mental/.test(text))
      return answer(
        `${bold("Employers")} pay for mental health, not patients. Stillwater Mind said it on 1 January.`,
        {
          steps: ["Read their press release", "Read your 14 companies"],
          list: {
            title: "Mental health",
            rows: work.items.filter((item) => item.sub === "Mental health").map(itemRow),
          },
          buttons: [toBrief("Employers pay for mental health, not patients."), openMap],
        },
      );
    if (/chart|month|over time/.test(q))
      return answer(`${bold("9 of 14")} charge for each patient now. In August it was two.`, {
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
          toBrief("9 of 14 charge for each patient now. In August it was two."),
          button("See what changed", "clock", { kind: "page", page: "changes" }),
        ],
      });
    if (/compare|models|two/.test(q))
      return answer(
        `${bold("For each patient")} is winning: 9 of 14 companies. Clinics like it because they pay only for what they use.`,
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
          buttons: [toBrief("9 of 14 companies charge for each patient, 3 of 14 by the month.")],
        },
      );
    const changed = allChanges(changesStore.get()).filter(
      (change) => change.what === "Price" && !change.older,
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
        buttons: [button("See what changed", "clock", { kind: "page", page: "changes" })],
        followUps: ["Compare two price models", "Show price changes as a chart"],
      },
    );
  }
  if (/what.*changed|since friday|new since/.test(q)) {
    const unread = unreadChanges(changesStore.get());
    const all = allChanges(changesStore.get()).filter((change) => !change.older);
    return answer(
      `${bold(count(all.length, "change"))} on the pages we read${unread ? "" : ", and you have looked at all of them"}. Most are about price.`,
      {
        steps: ["Compared each page with our last copy"],
        table: {
          title: "What changed",
          head: ["When", "Company", "Now"],
          rows: all.map((change) => [change.when, change.company, change.now]),
        },
        buttons: [button("See what changed", "clock", { kind: "page", page: "changes" })],
        followUps: ["Who changed prices this week?"],
      },
    );
  }
  if (/map|money|raised|open jobs|hiring/.test(q) && !part) {
    const money = /money|raised/.test(q);
    const hiring = /jobs|hiring/.test(q);
    return answer(
      money
        ? `${bold("Remote monitoring")} raised most: $310m this year.`
        : hiring
          ? `${bold("Remote monitoring")} wants to hire most: 62 open jobs.`
          : `Your map has five parts and ${bold(`${TOTAL} new companies`)}.`,
      {
        steps: ["Compared your 5 parts"],
        chart: money
          ? parts("Raised this year, in $m", (entry) => entry.raised)
          : hiring
            ? parts("Open jobs", (entry) => entry.jobs)
            : parts("New companies this year", (entry) => entry.companies),
        buttons: [openMap],
      },
    );
  }
  if (part && !/full/.test(q)) {
    const say = `${bold(part.name)} has ${part.companies} new companies this year, ${part.growth ? `${part.growth} more since September` : "none since June"}. ${part.line}.`;
    return answer(
      `${say}${/why/.test(q) && part.name === "Remote monitoring" ? " The reason we heard: clinics pay only when a patient is watched." : ""}`,
      {
        steps: [`Read ${part.name}`, "Compared your 5 parts"],
        list: {
          title: part.name,
          rows: work.items.filter((item) => item.sub === part.name).map(itemRow),
        },
        buttons: [toBrief(say), openMap],
        followUps: ["Which part is too full?", "Who pays for it?"],
      },
    );
  }
  if (/grow|full|fastest|market|part/.test(q)) {
    const full = /full/.test(q);
    const say = full
      ? `${bold("Remote monitoring")} is the fullest: 14 of ${TOTAL} new companies are there. ${bold("Clinic software")} still has room for small teams.`
      : `${bold("Remote monitoring")} grows fastest: 5 more companies since September. ${bold("Clinic software")} is next with 4.`;
    return answer(say, {
      steps: ["Compared your 5 parts", "Checked new companies and money raised"],
      chart: full
        ? parts("New companies this year", (entry) => entry.companies)
        : parts("More since September", (entry) => entry.growth),
      buttons: [toBrief(say), openMap],
      followUps: ["Why is remote monitoring growing?", "Which part is still easy to enter?"],
    });
  }
  if (/my brief|finish/.test(q))
    return answer(
      "Two parts of your brief are not written yet: what could go wrong, and what you do next. We can write a first text from what we know.",
      {
        steps: ["Read your brief"],
        buttons: [button("Open your brief", "file", { kind: "page", page: "brief" })],
        followUps: [small("Turn my map into three slides")],
      },
    );
  return null;
}
