import { dataFor } from "./account";
import { INFO } from "./data";
import { firstKnows } from "./first-knows";
import { knowsStores } from "./knows-store";
import { firstIntro, introStore } from "./own-intro";
import { resumeStore } from "./own-resume";
import { siteStore } from "./own-site";
import { skillsStore } from "./own-skills";
import { reportStores } from "./reports-store";
import { rulesStores } from "./rules-store";
import { sessionStore } from "./session";
import { firstCity } from "./settings-city";
import { saveSetting, settingsStores } from "./settings-store";
import type { Settings } from "./settings-store";
import { factAt } from "./setup-facts";
import { findLink } from "./setup-guess";
import { asksOwn, changedFact, plainWords } from "./setup-own-facts";
import type { Run } from "./setup-run";
import { WHERE_FACT } from "./setup-rows";
import { EXAMPLE_FILE } from "./setup-seeds";
import { setupStore, signature } from "./setup-store";
import { PIPELINE_KEYS } from "./types";
import type { Item, PipelineKey } from "./types";
import { wordsStores } from "./words-store";
import { workStore } from "./work";

/** A fact in the person's own words, or nothing when it is our guess or our example. */
function toldFact(run: Run, index: number): string {
  const { value, source } = factAt("meet", run, index);
  return /^You (told us|changed this)/.test(source) ? value : "";
}

/** Why something fits, without a likeness to our example person. */
export const ownWhy = (pipeline: PipelineKey, run: Run, why: string): string =>
  asksOwn(pipeline, run) ? plainWords(pipeline, why) : why;

/** What somebody shares with our example person only. */
const EXAMPLE_FIT = ["Same city", "Same school", "Same event"];

/** A result without a likeness to our example person. Without a resume nothing is shown yet. */
export function ownItem(pipeline: PipelineKey, run: Run, item: Item): Item {
  if (!asksOwn(pipeline, run)) return item;
  const why = ownWhy(pipeline, run, item.why);
  if (EXAMPLE_FIT.includes(item.fit)) return { ...item, why, fit: "Climate" };
  if (!item.skills || (run.file && run.file !== EXAMPLE_FILE)) return { ...item, why };
  return {
    ...item,
    why,
    fit: "Fits some",
    skills: `0/${item.skills.split("/")[1] ?? "1"}`,
    missing: item.missing === "Nothing" ? "Your resume" : item.missing,
  };
}

/** The questions on Home that setup did not answer yet. */
export function openQuestions<T extends { ask: string }>(
  pipeline: PipelineKey,
  run: Run,
  questions: T[],
): T[] {
  if (!changedFact(pipeline, run, WHERE_FACT[pipeline])) return questions;
  return questions.filter(({ ask }) => !/^Which countr/.test(ask));
}

/** People, bills and "never write to" of the example go. What the person added themselves stays. */
function firstSettings(pipeline: PipelineKey, run: Run, own: boolean): void {
  const store = settingsStores.of(pipeline);
  const now = store.get();
  const shipped = store.getInitial();
  const others = PIPELINE_KEYS.filter((key) => key !== pipeline);
  const started = others.some((key) => workStore(key).get().setupRows !== null);
  const known = signature(pipeline, sessionStore.get().email, setupStore.get().name, own);
  const change: Partial<Settings> = started
    ? {}
    : {
        people: now.people.filter(
          ({ email }) => !shipped.people.some((person) => person.email === email),
        ),
        leaveOut: now.leaveOut.filter((name) => !shipped.leaveOut.includes(name)),
        plan: now.plan === shipped.plan ? "Free" : now.plan,
        card: now.card === shipped.card ? "" : now.card,
        city: now.city === shipped.city ? firstCity(pipeline, run) : now.city,
      };
  if (now.line === shipped.line && (own || known !== INFO[pipeline].person)) change.line = "";
  saveSetting(pipeline, change);
}

/** The pages about the person: what they told us in setup, or nothing yet. */
function firstPages(pipeline: PipelineKey, run: Run, own: boolean): void {
  if (pipeline === "find") {
    siteStore.reset();
    if (own) siteStore.set((site) => ({ ...site, address: findLink(run.text) }));
    siteStore.set((site) => ({ ...site, readAt: "today" }));
  }
  if (pipeline === "job") {
    skillsStore.set({ added: [], counted: "Today" });
    resumeStore.reset();
    if (own)
      resumeStore.set({
        lines: [],
        tools: "",
        orders: {},
        file: run.file === EXAMPLE_FILE ? "" : run.file,
        job: "",
      });
  }
  if (pipeline === "meet") {
    introStore.reset();
    const { name } = settingsStores.of(pipeline).get();
    const self = { name, who: toldFact(run, 0), me: toldFact(run, 1), why: toldFact(run, 2) };
    if (own) introStore.set((intro) => firstIntro(intro, self));
    else introStore.set((intro) => ({ ...intro, give: "" }));
  }
}

/** What we know, how we write and choose, and the settings, as they are on somebody's first day. */
export function clearStores(pipeline: PipelineKey, run: Run, rows: number[]): void {
  const own = asksOwn(pipeline, run);
  const names = dataFor(pipeline, { setupRows: rows }).items.map((item) => item.name);
  knowsStores.of(pipeline).set(firstKnows(pipeline, run));
  wordsStores.of(pipeline).set((words) => ({
    ...wordsStores.of(pipeline).getInitial(),
    tone: words.tone,
    noFriday: false,
    taught: [],
  }));
  rulesStores.of(pipeline).reset();
  rulesStores.of(pipeline).set((state) => {
    const rules = {
      ...state.saved,
      letIn: state.saved.letIn.filter((name) => names.includes(name)),
    };
    return {
      ...state,
      saved: rules,
      versions: state.versions.map((version) => ({ ...version, when: "Today", rules })),
    };
  });
  firstSettings(pipeline, run, own);
  const { email } = sessionStore.get();
  reportStores.of(pipeline).reset();
  if (email)
    reportStores.of(pipeline).set((report) => ({ ...report, mail: { ...report.mail, to: email } }));
  firstPages(pipeline, run, own);
}
