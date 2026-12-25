import { aboutThing } from "./chat-answers-about";
import { COUNT_ANSWERS } from "./chat-answers-counts";
import { explainItem, ITEM_ANSWERS } from "./chat-answers-items";
import { marketAnswer } from "./chat-answers-market";
import { SAY_ANSWERS } from "./chat-answers-say";
import { TOPIC_ANSWERS } from "./chat-answers-topic";
import { explainPage, WORD_ANSWERS } from "./chat-answers-words";
import { shownQuestion, WORK_ANSWERS, writeSome } from "./chat-answers-work";
import { linkIn } from "./context-link";
import { firstDayAnswer, isStrange, notYet } from "./chat-first-day";
import {
  answer,
  askFacts,
  bold,
  button,
  count,
  itemRow,
  join,
  listLink,
  readList,
  quoted,
} from "./chat-facts";
import type { AskFacts } from "./chat-facts";
import type { Answer } from "./chat-types";
import { FACT_GROUPS, knowsStores } from "./knows-store";
import type { PipelineKey } from "./types";
import type { Work } from "./work";

const COMMON = new Set(
  "about after again also and any are ask been best both but can could did does done each find for from get give good have help how into just know like list look made make many more most much need new not now one only open our out over please read say see send show some tell than that the their them then there these they thing think this those two use very want was were what when where which who why will with work works would you your yours write people company companies jobs job person emails email messages message notes note".split(
    " ",
  ),
);

function rules(facts: AskFacts): Answer | null {
  if (!/\brules?\b|how (do|did) (we|you|i) (choose|pick)|settings|which rule/.test(facts.q))
    return null;
  const { rules: chosen } = facts.data;
  const top = [...chosen.sliders].sort((a, b) => b.value - a.value);
  const change = button("Change how we choose", "filter", { kind: "page", page: "rules" });
  if (/better|suggest/.test(facts.q) && facts.fresh)
    return answer(
      "I would change nothing on the first day. Look at your list first. If something on it does not fit, tell me what it is and move that rule.",
      { steps: ["Read how we choose"], buttons: [change] },
    );
  if (/better|suggest/.test(facts.q)) {
    const best = facts.data.report.reasons.bars[0];
    const low = top.at(-1);
    return answer(
      facts.pipeline === "map"
        ? `I would change one thing: move ${bold(low?.name ?? "")} up. It is at ${low?.value ?? 0} of 5 now, and it shows early which part grows next.`
        : `I would change one thing: move ${bold(low?.name ?? "")} up from ${low?.value ?? 0}, and look at the list again. Keep what works: ${quoted(best?.name ?? "")}, ${best?.label ?? ""} answered.`,
      {
        steps: ["Read how we choose", "Compared it with your report"],
        buttons: [change],
      },
    );
  }
  return answer(
    `${bold(top[0]?.name ?? "")} counts most. We never pick: ${join(chosen.never.map((name) => name.toLowerCase()))}. You can change this any time.`,
    {
      steps: ["Read how we choose"],
      chart: {
        title: chosen.title,
        bars: top.map((slider) => ({ name: slider.name, value: slider.value, total: 5 })),
      },
      buttons: [change],
    },
  );
}

function knows(facts: AskFacts): Answer | null {
  if (!/know about me|do you know|what inroad knows|about me\b/.test(facts.q)) return null;
  const known = knowsStores.of(facts.pipeline).get();
  return answer(`Here is what I know about you. Our guesses can be wrong, so correct them.`, {
    steps: ["Read what InRoad knows about you"],
    table: {
      title: "What InRoad knows",
      head: ["What", "From"],
      rows: FACT_GROUPS.flatMap(({ key }) =>
        known[key].filter((fact) => !fact.wrong).map((fact) => [fact.text, fact.from]),
      ),
    },
    buttons: [button("Correct something", "brain", { kind: "page", page: "knows" })],
  });
}

function sources(facts: AskFacts): Answer | null {
  if (!/come(s)? from|source|where.*from|prove|how do you know/.test(facts.q)) return null;
  return answer(
    "Everything here comes from pages we read or from what you told us. Open the sources to see the words we used. If one is wrong, tell us there.",
    {
      steps: ["Looked up the pages we read"],
      buttons: [button("Show the sources", "link", { kind: "panel", panel: "src" })],
    },
  );
}

function hello(facts: AskFacts): Answer | null {
  if (/^(hi|hello|hey|good (morning|evening|afternoon))\b/.test(facts.q))
    return answer(
      `${facts.fresh ? "Hello" : `Hello ${facts.info.firstName}`}. Ask me about your ${facts.info.unit}, your messages or your rules.`,
      {
        followUps: ["What should I do first?", "Who answered?"],
      },
    );
  if (/^(thanks|thank you|great|ok|okay|perfect)\b/.test(facts.q))
    return answer("You are welcome. I am here when you need me.", {
      followUps: ["What should I do next?"],
    });
  if (/^help$|what can you do|how does this work/.test(facts.q))
    return answer(
      `I read your ${facts.info.unit}, your ${facts.info.draftWord}s, your tasks and your rules, and answer from them. I can also write a first ${facts.info.draftWord}, add a task or find something in your list. I never send anything by myself.`,
      { followUps: ["What should I do first?", "Who answered?", "How do we choose?"] },
    );
  return null;
}

/** Looks for the words of the question in the list. */
function wordSearch(facts: AskFacts): Answer | null {
  const words = (facts.q.match(/[\p{L}]{3,}/gu) ?? []).filter((word) => !COMMON.has(word));
  for (const word of words) {
    const stem = word.replace(/(ies|es|s|ing)$/, "");
    if (stem.length < 3) continue;
    const found = facts.work.items.filter((item) =>
      Object.values(item).some(
        (value) => typeof value === "string" && new RegExp(`\\b${stem}`, "i").test(value),
      ),
    );
    if (!found.length) continue;
    return answer(
      `${bold(count(found.length, facts.info.unitOne, facts.info.unit))} on your list ${found.length === 1 ? "has" : "have"} “${word}”: ${join(found.slice(0, 3).map((item) => item.name))}${found.length > 3 ? " and more" : ""}.`,
      {
        steps: [readList(facts), `Looked for “${word}”`],
        list: { title: "Found on your list", rows: found.slice(0, 5).map(itemRow) },
        buttons: [button("Show them in the list", "filter", { kind: "find", word })],
      },
    );
  }
  return null;
}

function unknown(facts: AskFacts): Answer {
  return answer(
    `I do not know that. I can only answer from your ${facts.info.unit}, your ${facts.info.draftWord}s, your tasks and your rules, and it is not in there.`,
    {
      steps: [readList(facts), "Read your tasks and rules"],
      known: false,
      buttons: [listLink(facts)],
      followUps: ["What can you do?", "What should I do first?"],
    },
  );
}

const FILE = /[\w-]+\.(pdf|docx?|txt|csv|xlsx?|png|jpe?g|md)\b/i;

/** Answers from what is saved in the app. Nothing is made up: what we cannot find, we say. */
export function answerQuestion(
  pipeline: PipelineKey,
  work: Work,
  question: string,
  about = "",
  before?: Answer,
): Answer {
  const facts = askFacts(pipeline, work, question, about, before);
  const market = (entry: AskFacts) => (pipeline === "map" ? marketAnswer(entry) : null);
  const order = [
    hello,
    writeSome,
    firstDayAnswer,
    facts.fresh ? null : shownQuestion,
    aboutThing,
    ...SAY_ANSWERS,
    ...ITEM_ANSWERS,
    TOPIC_ANSWERS[pipeline],
    market,
    rules,
    knows,
    ...WORD_ANSWERS,
    ...WORK_ANSWERS,
    ...COUNT_ANSWERS,
    sources,
    facts.items.length ? explainItem : null,
    explainPage,
    wordSearch,
  ];
  let found: Answer | null = null;
  let strange = false;
  for (const entry of order) {
    const next = entry?.(facts) ?? null;
    if (!next) continue;
    if (!isStrange(facts, next)) {
      found = next;
      break;
    }
    strange = true;
  }
  const said = found ?? (strange ? notYet(facts) : unknown(facts));
  const result = facts.fresh
    ? { ...said, steps: said.steps.filter((step) => !/^Read what .* (said|asked)$/.test(step)) }
    : said;
  const link = linkIn(about);
  if (link)
    return {
      ...result,
      text: `I keep the link “${link}”, but I cannot open pages in this preview. Paste the words and I can use them.\n${result.text}`,
    };
  const file = FILE.exec(about)?.[0];
  if (!file) return result;
  return {
    ...result,
    text: `I can see the name “${file}”, but I cannot open files here. Paste the words and I can use them.\n${result.text}`,
  };
}
