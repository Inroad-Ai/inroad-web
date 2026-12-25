import { DATA } from "./data";
import { afterDraft, answerDraft, thanksDraft } from "./draft-answers";
import { LETTERS } from "./draft-letters";
import { ownWords } from "./draft-own";
import { itemNamed, plainDraft, reminderDraft } from "./draft-plain";
import { draftFor } from "./drafts";
import { addDraft } from "./own-work";
import type { Draft, Item, PipelineKey } from "./types";
import { changeWork, setStage, workStore } from "./work";
import { AFTER, ANSWER, REMINDER, THANKS } from "./work-ids";
import { laterDay } from "./work-links";
import { callFor, prepStores } from "./work-prep";

/** What the person said right after the call with this item. */
function toldAbout(pipeline: PipelineKey, item: Item): string {
  const call = callFor(pipeline, workStore(pipeline).get().items, item.id);
  return (call && prepStores.of(pipeline).get()[call.id]?.told) ?? "";
}

export { AFTER, ANSWER, REMINDER, THANKS };
const FOLLOW_UPS = [
  { start: REMINDER, write: reminderDraft },
  {
    start: ANSWER,
    write: (pipeline: PipelineKey, item: Item) =>
      answerDraft(pipeline, item, laterDay(pipeline, workStore(pipeline).get(), item.name)),
  },
  { start: THANKS, write: thanksDraft },
  {
    start: AFTER,
    write: (pipeline: PipelineKey, item: Item) =>
      afterDraft(pipeline, item, toldAbout(pipeline, item)),
  },
];

/** Letters that follow from where an item is now, such as a reminder. */
function followUp(pipeline: PipelineKey, id: string): { about: string; draft: Draft } | null {
  const kind = FOLLOW_UPS.find(({ start }) => id.startsWith(start));
  const item = workStore(pipeline)
    .get()
    .items.find((entry) => id === `${kind?.start}${entry.id}`);
  return item && kind ? { about: item.name, draft: kind.write(pipeline, item) } : null;
}

/** These are only written when somebody asks for them, so they count as waiting at once. */
const WRITTEN_ON_ASK = [ANSWER, THANKS, AFTER];

/** Makes sure a written letter waits in the queue. Letters are only added once somebody opens them. */
export function ensureLetter(pipeline: PipelineKey, id: string): void {
  if (
    workStore(pipeline)
      .get()
      .messages.some((message) => message.id === id)
  )
    return;
  const letter = LETTERS[pipeline].find((entry) => entry.id === id) ?? followUp(pipeline, id);
  if (!letter) return;
  changeWork(pipeline, (work) => ({
    ...work,
    messages: [
      {
        id,
        about: letter.about,
        when: "Today",
        status: "waiting",
        sendAt: "",
        quiet: !WRITTEN_ON_ASK.some((start) => id.startsWith(start)),
        draft: letter.draft,
      },
      ...work.messages,
    ],
  }));
}

/** Writes the first message to somebody new. Returns the id of the message. */
export function writeFirst(pipeline: PipelineKey, item: Item): string {
  addDraft(pipeline, {
    id: item.id,
    about: item.name,
    why: item.why,
    draft: ownWords(pipeline, plainDraft(pipeline, item)),
  });
  if (pipeline !== "map") {
    changeWork(pipeline, (work) =>
      setStage(work, item.name, pipeline === "job" ? "Ready" : "Written"),
    );
  }
  return item.id;
}

/** The message as it was first written, before anybody changed it. */
export function firstDraft(pipeline: PipelineKey, id: string, about: string): Draft | null {
  const letter = LETTERS[pipeline].find((entry) => entry.id === id);
  if (letter) return letter.draft;
  const follow = followUp(pipeline, id);
  if (follow) return follow.draft;
  const card = DATA[pipeline].board
    .flatMap((column) => column.cards)
    .find((entry) => entry.id === id);
  if (card) return draftFor(pipeline, card);
  const item =
    itemNamed(pipeline, about) ??
    workStore(pipeline)
      .get()
      .items.find((entry) => entry.name === about);
  return item ? ownWords(pipeline, plainDraft(pipeline, item)) : null;
}
