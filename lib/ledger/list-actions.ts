import { isNewAccount } from "./account";
import { itemsWord } from "./list-facts";
import { addTask } from "./own-work";
import type { BoardCard, Item, PipelineKey } from "./types";
import { cardIn } from "./work-cards";
import { changeWork, log, moveCard, setStage } from "./work";
import type { Work } from "./work";

/** The stage words of the list, in the order of the board columns. The map has no stages. */
const STAGES: Record<PipelineKey, string[]> = {
  find: ["Written", "Sent", "Answered", "Call booked", "Customer"],
  job: ["Ready", "Sent", "Answered", "Interview", "Offer"],
  meet: ["Written", "Sent", "Answered", "Call booked", "Met"],
  map: [],
};
export const stagesOf = (pipeline: PipelineKey) => STAGES[pipeline];

export const stageForColumn = (pipeline: PipelineKey, work: Work, columnId: string) =>
  STAGES[pipeline][work.board.findIndex((column) => column.id === columnId)];

const newCard = (item: Item): BoardCard => ({
  id: item.id,
  name: item.name,
  sub: item.role ?? item.why,
  label: "",
  action: { kind: "none" },
  when: "Today",
  tone: "",
});

/** The item and its card always say the same. An item without a card gets one. */
export function placeItem(pipeline: PipelineKey, work: Work, item: Item, stage: string): Work {
  const columnId = work.board[STAGES[pipeline].indexOf(stage)]?.id;
  const staged = setStage(work, item.name, stage);
  if (!columnId) return staged;
  const card = work.board
    .flatMap((column) => column.cards)
    .find((entry) => entry.name === item.name);
  if (card) return moveCard(staged, card.id, columnId);
  return {
    ...staged,
    board: staged.board.map((column) =>
      column.id === columnId
        ? {
            ...column,
            cards: [cardIn(newCard(item), columnId, isNewAccount(work)), ...column.cards],
          }
        : column,
    ),
  };
}

export const changeStage = (pipeline: PipelineKey, item: Item, stage: string) =>
  changeWork(pipeline, (work) =>
    log(
      placeItem(pipeline, work, item, stage),
      `You moved ${item.name} to ${stage}`,
      `It was in ${item.stage ?? "New"} before`,
    ),
  );

/** Takes items off the list, the board and the queue of messages. */
export const leaveOut = (pipeline: PipelineKey, items: Item[], reason = "You left it out") => {
  const names = new Set(items.map((item) => item.name));
  return changeWork(pipeline, (work) =>
    log(
      {
        ...work,
        items: work.items.filter((item) => !names.has(item.name)),
        board: work.board.map((column) => ({
          ...column,
          cards: column.cards.filter((card) => !names.has(card.name)),
        })),
        messages: work.messages.map((message) =>
          names.has(message.about) &&
          (message.status === "waiting" || message.status === "scheduled")
            ? { ...message, status: "skipped" as const, sendAt: "" }
            : message,
        ),
      },
      `You took ${[...names].join(", ")} off the list`,
      reason,
    ),
  );
};

export const setWatching = (pipeline: PipelineKey, items: Item[], watching: boolean) => {
  const names = new Set(items.map((item) => item.name));
  return changeWork(pipeline, (work) =>
    log(
      {
        ...work,
        items: work.items.map((item) => (names.has(item.name) ? { ...item, watching } : item)),
      },
      `You ${watching ? "watch" : "stopped watching"} ${[...names].join(", ")}`,
      watching ? "We tell you when it changes" : "No more news about it",
    ),
  );
};

export function remindAbout(pipeline: PipelineKey, items: Item[]): () => void {
  const names = items.map((item) => item.name);
  const soonest = Math.min(...items.map((item) => item.daysLeft ?? 99));
  const title =
    names.length === 1
      ? `Look at ${names[0]} again`
      : `Look at ${names.length} ${itemsWord(pipeline, names.length)} again`;
  return addTask(pipeline, {
    title,
    about: names.join(", "),
    due: pipeline === "job" && soonest <= 4 ? "Tomorrow" : "Friday",
    label: "Open the list",
    action: { kind: "page", page: "list" },
  });
}
