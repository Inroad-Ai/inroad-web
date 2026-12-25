import { beforeEach, describe, expect, it } from "vitest";

import { dataFor } from "./account";
import { DATA } from "./data";
import { firstMessage, ownWords } from "./draft-own";
import { startFirstDay } from "./first-day";
import { openQuestions } from "./first-stores";
import { placePeople, topicOf } from "./own-links-map";
import { sessionStore } from "./session";
import { shownFact } from "./setup-facts";
import { END, patchRun, runs } from "./setup-run";
import { setupStore } from "./setup-store";
import { PIPELINE_KEYS } from "./types";
import type { PipelineKey } from "./types";
import { workStore } from "./work";
import { firstApprovals } from "./work-approvals";
import { autosNow } from "./work-truth";

const WORDS: Record<PipelineKey, string> = {
  find: "booking tool, Wales",
  job: "nurse, Manchester",
  meet: "repair cafe, Bristol",
  map: "cargo bike rental, Lyon",
};
const ONLY_THE_EXAMPLE =
  /Karachi|data engineer|sensor data for|in marketing|Fernlight|\$49|clinic booking app|12 patients|your university/;

function begin(pipeline: PipelineKey, text: string) {
  workStore(pipeline).reset();
  runs.of(pipeline).reset();
  patchRun(pipeline, { startedAt: Date.now() - 60_000, base: END, text });
  startFirstDay(pipeline);
}

beforeEach(() => {
  sessionStore.reset();
  setupStore.reset();
});

describe.each(PIPELINE_KEYS)("somebody with their own words in %s", (pipeline) => {
  beforeEach(() => begin(pipeline, WORDS[pipeline]));

  it("never writes what only the example person did", () => {
    const { items } = workStore(pipeline).get();
    expect(items.length).toBeGreaterThan(0);
    const drafts = [
      ownWords(pipeline, DATA[pipeline].draft),
      ...items.map(({ name, why }) => firstMessage(pipeline, { name, sub: why })),
    ];
    for (const draft of drafts) {
      const said = [...draft.body, ...draft.short].map(({ text }) => text).join(" ");
      expect(said, draft.to).not.toMatch(ONLY_THE_EXAMPLE);
      expect(draft.body.length, draft.to).toBeGreaterThan(0);
    }
  });

  it("does not claim a shared city, school or event", () => {
    const { items } = workStore(pipeline).get();
    expect(JSON.stringify(items)).not.toMatch(/Karachi|Same (city|school|event)/);
  });
});

it("keeps the messages of the busy example as they are", () => {
  for (const pipeline of PIPELINE_KEYS) {
    workStore(pipeline).reset();
    expect(ownWords(pipeline, DATA[pipeline].draft)).toBe(DATA[pipeline].draft);
  }
});

it("puts nobody under Karachi on the picture of somebody from Bristol", () => {
  begin("meet", WORDS.meet);
  const { items } = workStore("meet").get();
  const { shown } = placePeople(items);
  const hana = items.find((item) => item.name === "Hana Yousaf");
  expect(hana && topicOf(hana, shown)).toBe("Climate");
  const busy = placePeople(DATA.meet.items).shown;
  expect(busy.find((person) => person.name === "Hana Yousaf")?.topic).toBe("Karachi");
});

it("asks only what fits a market of one's own", () => {
  begin("map", WORDS.map);
  const work = workStore("map").get();
  expect(firstApprovals("map", work).map(({ title }) => title)).not.toContain(
    "Watch remote monitoring?",
  );
  expect(autosNow("map", work).map(({ title }) => title)).toEqual(["Look for new companies"]);
  const rules = dataFor("meet", { setupRows: [0, 1] }).rules.sliders.map(({ name }) => name);
  expect(rules).not.toContain("Works with data");
});

it("does not fill in what the person never said about themselves", () => {
  begin("map", WORDS.map);
  expect(shownFact("map", runs.of("map").get(), 2).value).toBe("");
  expect(shownFact("map", runs.of("map").get(), 0).value).toBe("Cargo bike rental");
  begin("find", "");
  expect(shownFact("find", runs.of("find").get(), 0).value).not.toBe("");
});

it("does not ask again where to look", () => {
  begin("find", WORDS.find);
  const questions = [{ ask: "Which countries can you serve?" }, { ask: "Do you give a trial?" }];
  expect(openQuestions("find", runs.of("find").get(), questions)).toHaveLength(1);
  begin("find", "booking tool");
  expect(openQuestions("find", runs.of("find").get(), questions)).toHaveLength(2);
});
