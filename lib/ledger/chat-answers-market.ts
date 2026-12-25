import { openMap, payerKnown, priceAnswer, toBrief } from "./chat-answers-price";
import { reportSlides } from "./chat-answers-topic";
import { answer, bold, button, count, itemRow, small } from "./chat-facts";
import type { AskFacts } from "./chat-facts";
import type { Answer } from "./chat-types";
import { allChanges, changesStore, sinceFriday, unreadChanges } from "./own-changes";
import { MARKET } from "./own-market";

const TOTAL = MARKET.reduce((sum, part) => sum + part.companies, 0);
const parts = (title: string, value: (part: (typeof MARKET)[number]) => number) => ({
  title,
  bars: MARKET.map((part) => ({
    name: part.name,
    value: value(part),
    total: Math.max(...MARKET.map(value)),
  })),
});

function standsStill({ q }: AskFacts): Answer | null {
  const failed = /fail|closed|stopped|went wrong/.test(q);
  if (!failed && !/stand(s|ing)? still|slowest|not grow|grows? least/.test(q)) return null;
  const least = MARKET.at(-1)?.name ?? "";
  return answer(
    failed
      ? `I do not know who stopped. We count companies that start, not ones that close. What I can say: ${bold(least)} did not grow since June.`
      : `${bold(least)} stands still. No new company started there since June, and nobody there raised money this year.`,
    {
      steps: ["Compared your 5 parts"],
      known: !failed,
      chart: parts("More since September", (entry) => entry.growth),
      buttons: [openMap],
      followUps: ["What do small teams do?"],
    },
  );
}

function smallTeams({ q, work }: AskFacts): Answer | null {
  if (!/cost to start|need to start|small teams/.test(q)) return null;
  const young = work.items.filter(
    (item) =>
      Number(item.started) >= 2024 && (!/cost|need/.test(q) || item.sub === "Clinic software"),
  );
  const list = {
    title: "Small and new",
    rows: young.map((item) => ({
      ...itemRow(item),
      why: `${item.why}. ${item.people} people, ${item.started}`,
    })),
  };
  if (/cost|need/.test(q)) {
    const say = `${bold("Little money")}, next to the other parts. New clinic software companies start with fewer than 20 people. All 11 together raised $96m this year, and remote monitoring raised $310m.`;
    return answer(`${say} I have no exact price for one company. A founder can tell you.`, {
      steps: ["Compared money raised", "Checked how many people they start with"],
      chart: parts("Raised this year, in $m", (entry) => entry.raised),
      list,
      buttons: [toBrief(say), openMap],
    });
  }
  const say = `Small teams do ${bold("one job for a clinic")}, not everything. Quill Notes writes the visit summary with 18 people. Beacon Heart watches hearts with 16.`;
  return answer(say, {
    steps: ["Read your 14 companies", "Checked when each one started"],
    list,
    buttons: [toBrief(say), openMap],
  });
}

function whatIsNew({ q }: AskFacts): Answer | null {
  if (!/what.*changed|since friday|new since/.test(q)) return null;
  const state = changesStore.get();
  const all = sinceFriday(allChanges(state));
  return answer(
    `${bold(count(all.length, "change"))} since Friday on the pages we read${unreadChanges(state) ? "" : ", and you have looked at all of them"}. Most are about price.`,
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

function asMap({ q }: AskFacts): Answer | null {
  if (!/map|money|raised|open jobs|hiring/.test(q)) return null;
  const money = /money|raised/.test(q);
  const hiring = /jobs|hiring/.test(q);
  return answer(
    money
      ? `${bold("Remote monitoring")} raised most: $310m this year.`
      : hiring
        ? `${bold("Remote monitoring")} wants to hire most: 62 open jobs.`
        : `Your map has five parts and ${bold(`${TOTAL} new companies`)}. Open it to see each part by its size.`,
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

function growth({ q, about, talk, work, fresh }: AskFacts): Answer | null {
  if (/full/.test(q)) {
    const say = `${bold("Remote monitoring")} is the fullest: 14 of ${TOTAL} new companies are there. ${bold("Clinic software")} still has room for small teams.`;
    return answer(say, {
      steps: ["Compared your 5 parts", "Checked new companies and money raised"],
      chart: parts("New companies this year", (entry) => entry.companies),
      buttons: [toBrief(say), openMap],
      followUps: ["Which part is still easy to enter?"],
    });
  }
  const named = (text: string) =>
    MARKET.find((entry) => text.toLowerCase().includes(entry.name.toLowerCase()));
  const part = named(`${q} ${about}`) ?? (/\bwhy\b/.test(q) ? named(talk) : undefined);
  if (part) {
    const monitoring = part.name === "Remote monitoring";
    const say = `${bold(part.name)} has ${part.companies} new companies this year, ${part.growth ? `${part.growth} more since September. ${part.line}` : "none since June"}.`;
    const why = !/\bwhy\b/.test(q)
      ? ""
      : monitoring
        ? `Because ${bold("clinics pay only when a patient is watched")}, so small clinics say yes in days. ${fresh ? "" : "Farah Nadeem told you this. "}`
        : "I have no reason from a person there yet. What the numbers say: ";
    return answer(`${why}${say}`, {
      steps: [`Read ${part.name}`, "Compared your 5 parts"],
      list: {
        title: part.name,
        rows: work.items.filter((item) => item.sub === part.name).map(itemRow),
      },
      buttons: [toBrief(say), openMap],
      followUps: [
        ...(monitoring ? ["Which part is too full?"] : []),
        ...(payerKnown(part.name) ? [`Who pays for ${small(part.name)}?`] : []),
      ],
    });
  }
  if (!/grow|fastest|market|part/.test(q)) return null;
  const say = `${bold("Remote monitoring")} grows fastest: 5 more companies since September. ${bold("Clinic software")} is next with 4.`;
  return answer(say, {
    steps: ["Compared your 5 parts", "Checked new companies and money raised"],
    chart: parts("More since September", (entry) => entry.growth),
    buttons: [toBrief(say), openMap],
    followUps: ["Why is remote monitoring growing?", "Which part is still easy to enter?"],
  });
}

function brief({ q }: AskFacts): Answer | null {
  if (!/my brief|finish/.test(q)) return null;
  return answer(
    "Two parts of your brief are not written yet: what could go wrong, and what you do next. We can write a first text from what we know.",
    {
      steps: ["Read your brief"],
      buttons: [button("Open your brief", "file", { kind: "page", page: "brief" })],
      followUps: ["Turn my map into three slides"],
    },
  );
}

/** Questions about the market itself. */
export function marketAnswer(facts: AskFacts): Answer | null {
  if (/slides/.test(facts.q)) return reportSlides();
  if (/what should i|this list|do not know/.test(facts.q)) return null;
  for (const entry of [standsStill, smallTeams, priceAnswer, whatIsNew, brief, asMap, growth]) {
    const found = entry(facts);
    if (found) return found;
  }
  return null;
}
