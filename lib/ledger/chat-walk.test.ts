import { describe, expect, it } from "vitest";

import { answerQuestion } from "./chat-answer";
import { askQuestion, chatStore, newChat, openChat } from "./chat";
import { suggested } from "./chat-suggested";
import type { Answer } from "./chat-types";
import { PIPELINE_KEYS } from "./types";
import { workStore } from "./work";

/** What an answer has to talk about to be an answer to that question. The first match counts. */
const EXPECTED: [question: RegExp, answer: RegExp][] = [
  [/^Which part is still easy/, /^Clinic software/],
  [/^What should I learn before/, /portfolio link and design system/],
  [/^Which companies should I write|^Who should I write to/, /^Start with .+ and .+/],
  [/^Who can introduce/, /Hana Yousaf can/],
  [/^How many replies/, /^\d+ repl(y|ies): .+ not answered yet/],
  [/^What should I say to/, /^Say this to Mei Tanaka[^]*“.+”/],
  [/^Who pays for mental/, /^Employers pay/],
  [/^Who pays for/, /^(Clinics|Employers) pay/],
  [/^Which part stands still/, /^Insurance stands still/],
  [/^What does it cost/, /money[^]*\$\d+m/],
  [/^Show it as a map/, /map has five parts/],
  [/^What is growing/, /grows fastest/],
  [/^Why is remote monitoring/, /^Because/],
  [/^Which part is too full/, /is the fullest/],
  [/^What do small teams/, /^Small teams do/],
  [/^Compare two price/, /For each patient is winning/],
  [/^Who changed prices/, /changed (its|their) price/],
  [/^Show price changes/, /charge for each patient/],
  [/slides/, /^Three slides/],
  [/^Which jobs need a portfolio/, /ask for a portfolio link/],
  [/(write the|portfolio) page/, /Here is a first page/],
  [/^Is motion design/, /^Not now/],
  [/^Which job (should|closes)|^What closes/, /closes first|^Next is|due on/],
  [/a good place/, /^Yes/],
  [/^Questions for|^Good first questions/, /^Ask .+ one real question/],
  [/^Rewrite my first line/, /first line: “/],
  [/left out\?/, /reason to leave something out/],
  [/^What is missing in this list/, /leave something out|are missing/],
  [/^Practise|^Play the other/, /^I play .+ First question/],
  [/chances|replies as a chart|reason gets|makes people answer/, /works best/],
  [/^Show it by week/, /works best|every three months/],
  [/^What do Hana and/, /Hana Yousaf/],
  [/^Show who knows/, /closest to/],
  [/^What can I offer/, /^Offer/],
  [/^Write a thank you/, /thank you to/],
  [/^Write to (Mei|both)/, /already written/],
  [/^Write \d/, /^I picked/],
  [/^Who works on water/, /Leila Farouk/],
  [/^Who should I meet/, /^Start with/],
  [/^Why did Saltbox/, /own words: “/],
  [/^Why did Tomas/, /^Nobody can know/],
  [/^Why not/, /Be careful|nothing against/],
  [/^What to charge/, /^You charge/],
  [/^Make this a weekly plan/, /every Monday/],
  [/^Plan my/, /^You have \d+ things?/],
  [/^What should I do first/, /^Do this first/],
  [/^What waits/, /yes, and \d+ tasks? (is|are) open/],
  [/^What changed since/, /\d+ (changes|things?) since/],
  [/^Why is the first one/, /is first\./],
  [/^Show only the best/, /^Your best five/],
  [/^Make it shorter/, /a shorter one/],
  [/^Is every line true/, /lines have a source/],
  [/^Who else could/, /is next/],
  [/^What do they really want/, /asks for/],
  [/^What should I not say/, /^Do not/],
  [/warmer$/, /^Here is a warmer answer/],
  [/^Is my answer too long/, /\d+ words/],
  [/ask next/, /may ask|Most likely/],
  [/^Where do I lose/, /^Most stop at/],
  [/^Who (else )?should I remind|^Who else/, /waits longest|^Nobody/],
  [/^Explain this in one line/, /You have \d+ of \d+/],
  [/^What should I change/, /^Do more|^Look less/],
  [/^Why is this the best/, /^Because/],
  [/^What happens if I wait/, /^If you wait/],
  [/^Give me another way/, /^Shorter/],
  [/^Why this person/, /We chose them because/],
  [/^Make it sound like me/, /as you would out loud/],
  [/^How do we choose|^Which rule/, /counts most/],
  [/^Suggest better/, /^I would change one thing/],
  [/weakest/, /weakest|hardest/],
  [/short story/, /^Use this one: “/],
  [/^Why does this matter/, /website/],
  [/good example/, /^A good example/],
  [/for my site/, /^Try this/],
  [/^What could go wrong/, /Be careful|nothing against/],
  [/^Compare/, /fits? /],
  [/^(Find more|Companies) like/, /^Closest to|^Nothing on your list/],
  [/^Who answered/, /answered so far/],
  [/^Who do I owe/, /waits for you|^Nobody/],
  [/^Show me what you prepared/, /^For /],
  [/^Explain this/, /./],
  [
    /^What should I do about/,
    /^(Do |Start|Send|Keep|Look|Leave|Write|Check|Give|Ask|Read|Nothing|Nobody|Change|The )|answer|next/,
  ],
  [/^Show me where it comes/, /We |we |Each |They come|from/],
];

const plain = (text: string) => text.replace(/<\/?b>/g, "");

describe.each(PIPELINE_KEYS)("every suggested question for %s", (pipeline) => {
  const work = workStore(pipeline).get();
  const steps: { question: string; about: string; answer: Answer; path: string[] }[] = [];
  const circles: string[] = [];
  const walk = (question: string, about: string, before: Answer | undefined, path: string[]) => {
    const answer = answerQuestion(pipeline, work, question, about, before);
    const text = plain(answer.text);
    if (path.includes(question) || path.includes(text)) {
      circles.push([...path, question].join(" > "));
      return;
    }
    steps.push({ question, about, answer, path });
    for (const next of answer.followUps) walk(next, "", answer, [...path, question, text]);
  };
  for (const { question, about } of suggested(pipeline)) walk(question, about, undefined, []);

  it("gets an answer to that question", () => {
    const wrong = steps.flatMap(({ question, about, answer }) => {
      const expected = EXPECTED.find(([asked]) => asked.test(question))?.[1];
      const good = answer.known && expected?.test(plain(answer.text));
      return good ? [] : [`${question} [${about}]: ${plain(answer.text)}`];
    });
    expect([...new Set(wrong)]).toEqual([]);
  });

  it("talks about the thing the button stands next to", () => {
    const usual = steps.filter(({ question }) => /^What should I do about it/.test(question));
    const texts = new Map(usual.map(({ about, answer }) => [about, plain(answer.text)]));
    expect(usual.length).toBeGreaterThan(5);
    for (const item of work.items) {
      const text = texts.get(item.name);
      if (text) expect(text).toContain(item.name);
    }
  });

  it("never goes in a circle", () => {
    expect(circles).toEqual([]);
  });
});

describe("a chat", () => {
  it.each(PIPELINE_KEYS)("does not offer a question twice in %s", (pipeline) => {
    newChat(pipeline);
    let next: string | undefined = suggested(pipeline)[0]?.question;
    const asked: string[] = [];
    while (next) {
      askQuestion(pipeline, next);
      asked.push(next);
      const offered = openChat(chatStore(pipeline).get())?.exchanges.at(-1)?.answer.followUps ?? [];
      expect(offered.filter((question) => asked.includes(question))).toEqual([]);
      next = offered.at(0);
    }
    expect(asked.length).toBeGreaterThan(1);
  });
});
