import {
  EARLIER,
  firstQuestions,
  pageQuestions,
  PLACE_QUESTIONS,
  USUAL_QUESTIONS,
} from "./chat-suggest";
import { dataFor, isNewAccount } from "./account";
import { INFO } from "./data";
import { COMPARE_STORIES } from "./list-compare-stories";
import { MARKET } from "./own-market";
import { PIPELINE_PAGES, SHARED_PAGES } from "./types";
import type { PageKey, PipelineKey } from "./types";
import { workStore } from "./work";

export interface Suggested {
  question: string;
  /** What the question is about, as the page sends it. */
  about: string;
}

/** Every question the product offers somewhere, with what it is asked about. For the tests. */
export function suggested(pipeline: PipelineKey): Suggested[] {
  const work = workStore(pipeline).get();
  const data = dataFor(pipeline, work);
  const fresh = isNewAccount(work);
  const pages: PageKey[] = [...SHARED_PAGES, ...PIPELINE_PAGES[pipeline]];
  const has = (page: PageKey) => pages.includes(page);
  const { trend, reasons, speed, leftOut } = data.report;
  const person = work.messages.find((message) => message.status === "waiting");
  const task = work.tasks[0]?.title ?? "";
  const titles: Partial<Record<PageKey, string>> = data.pageNames;
  const at = (questions: string[], about: string) =>
    questions.map((question) => ({ question, about }));
  const place = (id: string, about: string) => at(PLACE_QUESTIONS[id] ?? USUAL_QUESTIONS, about);
  return [
    ...(fresh ? [] : at([data.answer.question, ...EARLIER[pipeline]], "")),
    ...at(
      firstQuestions(pipeline, fresh).map((entry) => entry.question),
      "",
    ),
    ...pages.flatMap((page) => at(pageQuestions(page, fresh), "")),
    ...pages.flatMap((page) => at(pageQuestions(page, fresh), titles[page] ?? "")),
    ...work.tasks.flatMap((entry) => place("hero", entry.title)),
    ...place("draft", `${INFO[pipeline].draftWord} to ${person?.draft.to ?? ""}`),
    ...(fresh ? [] : place("reply", `Answer to ${data.thread.who}`)),
    ...place("rules", "How we choose"),
    ...work.items.flatMap((item) => place("item", item.name)),
    ...(data.prep ? place("prep", `Your call with ${data.prep.who}`) : []),
    ...(has("site") ? place("site", "Website report") : []),
    ...(fresh
      ? []
      : [trend, reasons, speed, leftOut].flatMap((chart) => place("chart", chart.title))),
    ...work.history.flatMap((entry) => place("history", entry.title)),
    ...place("words", "How we write"),
    ...(fresh ? [] : place("cmp", COMPARE_STORIES[pipeline].title)),
    ...work.tasks.flatMap((entry) => place("task", entry.title)),
    ...(has("links") ? work.items.flatMap((item) => place("link", item.name)) : []),
    ...(has("mmap") ? MARKET.flatMap((part) => place("market", part.name)) : []),
    ...(has("resume") ? place("resume", "Your resume") : []),
    ...(has("asks") ? place("skills", "What jobs ask for") : []),
    ...at([`Show me what you prepared for: ${task}`], ""),
    ...(fresh
      ? []
      : at(
          {
            find: ["Write 3 emails", "How many replies did I get?", "Who answered me this week?"],
            job: ["Write 2 notes", "Write my portfolio page with me", "Which job closes first?"],
            meet: ["Write 2 messages", "What should I say to Mei?", "Who do I owe a reply?"],
            map: [
              "What is growing in this market?",
              "Who pays for it?",
              "What changed since Friday?",
            ],
          }[pipeline],
          "",
        )),
  ];
}
