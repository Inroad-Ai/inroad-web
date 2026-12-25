import { isNewAccount } from "./account";
import { checkFinds } from "./list-pool";
import type { Item, PipelineKey } from "./types";
import { changeWork, log, workStore } from "./work";

const PRICE_CHANGE = {
  name: "Kindred Line",
  why: "Now charges employers for each person",
  changedOn: "Today",
};

/** Puts new items on top of the list, once each. */
export function addFound(pipeline: PipelineKey, found: Omit<Item, "index">[]): () => void {
  return changeWork(pipeline, (work) => {
    const next = Math.max(-1, ...work.items.map((item) => item.index)) + 1;
    const fresh = found
      .filter((item) => !work.items.some((entry) => entry.name === item.name))
      .map((item, at) => ({ ...item, index: next + at }));
    if (!fresh.length) return work;
    const names = fresh.map((item) => item.name).join(", ");
    return log(
      { ...work, items: [...fresh, ...work.items] },
      `Added ${names}`,
      "From a new search",
      "InRoad",
    );
  });
}

/** What the check button finds: new items, or on the map one more price change. */
export function finishCheck(pipeline: PipelineKey): void {
  if (pipeline !== "map") {
    const found = checkFinds(pipeline, workStore(pipeline).get().items);
    if (found.length) addFound(pipeline, found);
    return;
  }
  changeWork(pipeline, (work) => {
    if (work.items.some((item) => item.name === PRICE_CHANGE.name && item.why === PRICE_CHANGE.why))
      return work;
    if (isNewAccount(work) && !work.items.some((item) => item.name === PRICE_CHANGE.name))
      return work;
    return log(
      {
        ...work,
        items: work.items.map((item) =>
          item.name === PRICE_CHANGE.name ? { ...item, ...PRICE_CHANGE } : item,
        ),
      },
      `${PRICE_CHANGE.name} changed its price`,
      PRICE_CHANGE.why,
      "InRoad",
    );
  });
}

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/** Something the person adds by name. Only the name is known, and the row says so. */
export function ownItem(pipeline: PipelineKey, name: string): Omit<Item, "index"> {
  const start = { id: `own-${slug(name)}`, name, why: "You added it yourself" };
  const unread = "Not read yet";
  const items: Record<PipelineKey, Omit<Item, "index">> = {
    find: {
      ...start,
      sub: unread,
      fit: "Partial",
      person: "Not found",
      emailState: "None",
      stage: "New",
      newest: "Today",
      checks: [],
    },
    job: {
      ...start,
      sub: "Job you found",
      role: "Job you found",
      fit: "Fits some",
      person: "Not listed",
      skills: "0/0",
      missing: unread,
      closes: "Not known",
      daysLeft: 30,
      stage: "New",
    },
    meet: {
      ...start,
      why: "You know them already",
      sub: unread,
      fit: "Same topic",
      sure: "Not known",
      way: "Email",
      stage: "New",
      newest: "Today",
    },
    map: {
      ...start,
      sub: "Other",
      fit: "",
      started: "Not known",
      people: "Not known",
      change: "Not public",
      changedOn: "Today",
      watching: true,
    },
  };
  return items[pipeline];
}

const NAMES: Record<string, string> = {
  "Pinegrove Schools": "Tariq Hale",
  "Oakfield Insurance": "Edith Moran",
  "Clover Studio": "Rabia Khan",
  "Oakline Homes": "Faiza Anwar",
};

/** Looks in more places for a name. Returns it, or an empty text when nobody is named in public. */
export function findPerson(pipeline: PipelineKey, item: Item): { name: string; undo: () => void } {
  const name = NAMES[item.name] ?? "";
  if (!name) return { name, undo: () => undefined };
  const undo = changeWork(pipeline, (work) =>
    log(
      {
        ...work,
        items: work.items.map((entry) =>
          entry.index === item.index
            ? { ...entry, person: name, ...(entry.emailState ? { emailState: "Not public" } : {}) }
            : entry,
        ),
      },
      `Found ${name} at ${item.name}`,
      "Named in a talk they gave in November",
      "InRoad",
    ),
  );
  return { name, undo };
}
