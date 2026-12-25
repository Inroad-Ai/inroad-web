import { isNewAccount } from "./account";
import { DATA, INFO } from "./data";
import { draftFor } from "./drafts";
import { placeItem, stageForColumn } from "./list-actions";
import type { BoardCard, PageKey, PipelineKey } from "./types";
import { REMINDER } from "./work-ids";
import { goesAt, letterState } from "./work-links";
import { openSlots } from "./work-reply-times";
import { offerSettled } from "./work-settled";
import { changeWork, log, moveCard, waitingMessages } from "./work";
import type { Work } from "./work";

export const FIRST_CARDS = 4;

/** Written cards and waiting messages are the same thing, so they change together. */
function settleMessage(pipeline: PipelineKey, work: Work, card: BoardCard, toFirst: boolean): Work {
  const found = work.messages.find((message) => message.id === card.id);
  if (!toFirst) {
    if (!found || found.status === "sent" || found.status === "skipped") return work;
    return {
      ...work,
      messages: work.messages.map((message) =>
        message.id === card.id ? { ...message, status: "sent", sendAt: "" } : message,
      ),
    };
  }
  if (found) {
    return {
      ...work,
      messages: work.messages.map((message) =>
        message.id === card.id ? { ...message, status: "waiting", sendAt: "" } : message,
      ),
    };
  }
  return {
    ...work,
    messages: [
      {
        id: card.id,
        about: card.name,
        when: "Today",
        status: "waiting",
        sendAt: "",
        draft: draftFor(pipeline, card),
      },
      ...work.messages,
    ],
  };
}

/** The board after a card moves: the card, its item in the list, its message and the history. */
export function boardAfter(
  pipeline: PipelineKey,
  work: Work,
  cardId: string,
  columnId: string,
  at = 0,
  bySelf = false,
): Work {
  const from = work.board.find((column) => column.cards.some((card) => card.id === cardId));
  const to = work.board.find((column) => column.id === columnId);
  const card = from?.cards.find((entry) => entry.id === cardId);
  if (!from || !to || !card) return work;
  if (from.id === to.id) return moveCard(work, cardId, columnId, at);
  const item = work.items.find((entry) => entry.name === card.name);
  const stage = stageForColumn(pipeline, work, columnId);
  const staged = item && stage ? placeItem(pipeline, work, item, stage) : work;
  const moved = moveCard(staged, cardId, columnId, at);
  return log(
    settleMessage(pipeline, moved, card, work.board[0]?.id === columnId),
    `You moved ${card.name} to ${to.name}`,
    bySelf ? "You sent it yourself" : `It was in ${from.name} before`,
  );
}

export const moveOnBoard = (
  pipeline: PipelineKey,
  cardId: string,
  columnId: string,
  at = 0,
  bySelf = false,
) => changeWork(pipeline, (work) => boardAfter(pipeline, work, cardId, columnId, at, bySelf));

const cardsIn = (work: Work, columnId: string) =>
  work.board.find((column) => column.id === columnId)?.cards ?? [];

/** How far the pipeline is, counted from the board. */
export function progressOf(pipeline: PipelineKey, work: Work): { done: number; talking: number } {
  const count = (id: string) => cardsIn(work, id).length;
  switch (pipeline) {
    case "find":
      return { done: count("customer"), talking: count("answered") + count("call-booked") };
    case "job":
      return { done: count("offer"), talking: count("answered") + count("interview") };
    case "meet":
      return { done: count("met"), talking: count("answered") + count("call-booked") };
    case "map":
      return { done: count("answered") + count("in-your-brief"), talking: count("answered") };
  }
}

interface Need {
  name: string;
  card: string;
  column: string;
  /** Sending one of these letters settles it. */
  letters: string[];
}
const NEEDS: Record<PipelineKey, Need[]> = {
  find: [
    { name: "Priya", card: "harbor-health", column: "answered", letters: [] },
    {
      name: "Tomas",
      card: "larkspur-hotels",
      column: "sent",
      letters: ["reminder-larkspur-hotels"],
    },
  ],
  job: [
    { name: "Mara", card: "quayside-tools", column: "answered", letters: [] },
    {
      name: "Clover Studio",
      card: "clover-studio",
      column: "ready-to-send",
      letters: ["clover-studio"],
    },
  ],
  meet: [
    { name: "Daniel", card: "daniel-osei", column: "answered", letters: [] },
    { name: "Hana", card: "hana-yousaf", column: "met", letters: ["notes-hana-yousaf"] },
  ],
  map: [{ name: "Farah", card: "farah-nadeem", column: "answered", letters: [] }],
};

export const letterSent = (work: Work, id: string) =>
  work.messages.some((message) => message.id === id && message.status === "sent");

function peopleWaiting(pipeline: PipelineKey, work: Work): string[] {
  return NEEDS[pipeline]
    .filter(
      (need, index) =>
        cardsIn(work, need.column).some((card) => card.id === need.card) &&
        !(index === 0 && work.replySent) &&
        !need.letters.some((id) => letterState(work, id) !== "open"),
    )
    .map((need) => need.name);
}

/** The next message with a time, so the board names what happens next. */
function nextToGo(pipeline: PipelineKey, work: Work): string {
  const next = work.messages.find((message) => message.status === "scheduled");
  if (!next) return "";
  const word = next.id.startsWith(REMINDER) ? "reminder" : INFO[pipeline].draftWord;
  return `. The ${word} to ${next.draft.to.split(" ")[0]} goes ${goesAt(next.sendAt)}`;
}

function newLead(pipeline: PipelineKey, work: Work): string {
  const waiting = waitingMessages(work).length;
  const { draftWord } = INFO[pipeline];
  if (!waiting) return "Nothing waits for you";
  return waiting === 1
    ? `One ${draftWord} waits for your yes`
    : `${waiting} ${draftWord}s wait for your yes`;
}

/** The sentence above the board. */
export function boardLead(pipeline: PipelineKey, work: Work): string {
  if (isNewAccount(work)) return newLead(pipeline, work);
  const people = peopleWaiting(pipeline, work);
  if (pipeline === "map") {
    const waiting = waitingMessages(work).length;
    const questions =
      waiting === 0
        ? "No question waits for you"
        : waiting === 1
          ? "One question waits for your yes"
          : `${waiting} questions wait for your yes`;
    return people.length ? `Farah answered. ${questions}` : questions;
  }
  if (people.length === 0) return `Nobody waits for you today${nextToGo(pipeline, work)}`;
  return `${people.join(" and ")} ${people.length === 1 ? "needs" : "need"} you today`;
}

export interface Hint {
  title: string;
  detail: string;
  label?: string;
  letter?: string;
  page?: PageKey;
  search?: string;
  /** The detail lists the free times that the answer offers too. */
  times?: boolean;
  /** Only true while the open conversation waits for an answer. */
  unanswered?: boolean;
}

const HINTS: Record<PipelineKey, Record<string, Hint>> = {
  find: {
    answered: {
      title: "You answer in about 5 hours",
      detail: "Harbor Health has waited 3",
      unanswered: true,
    },
    "call-booked": {
      title: "Free this week",
      detail: "",
      times: true,
      label: "Offer to Harbor Health",
      page: "reply",
      unanswered: true,
    },
    customer: {
      title: "Closest to yes",
      detail: "Harbor Health asked for a price",
      label: "Read their answer",
      page: "reply",
    },
  },
  job: {
    answered: {
      title: "You answer in about 4 hours",
      detail: "Mara has waited 1",
      unanswered: true,
    },
    interview: {
      title: "Practise before Thursday",
      detail: "Three questions, out loud",
      label: "Practise now",
      page: "prep",
      search: "practise=1",
    },
    offer: {
      title: "Two more may come",
      detail: "Saffron and Quayside are still talking",
      label: "Ask for a week more",
      letter: "offer-week",
    },
  },
  meet: {
    answered: { title: "Everyone who answered", detail: "said yes within two days" },
    "call-booked": {
      title: "Free this week",
      detail: "",
      times: true,
      label: "Offer to Mei",
      letter: "mei-tanaka",
    },
    met: {
      title: "Three to go",
      detail: "You want to meet five people",
      label: "See who is next",
      page: "list",
    },
  },
  map: {
    asked: {
      title: "Still no answer?",
      detail: "We remind both today at 18:00",
      label: "Read the reminder",
      letter: "reminder-dr-lin-wei",
    },
    "in-your-brief": {
      title: "Your brief is due Thursday",
      detail: "One part is still empty",
      label: "Fill the last part",
      page: "brief",
    },
  },
};
const COUNT_WORDS = ["None", "One", "Two", "Three", "Four"];

/** A small note under the cards of a column, as long as it is true. */
export function hintFor(pipeline: PipelineKey, work: Work, columnId: string): Hint | null {
  const hint = HINTS[pipeline][columnId];
  if (isNewAccount(work) && (columnId !== "met" || !cardsIn(work, columnId).length)) return null;
  if (!hint || (hint.unanswered && work.replySent)) return null;
  if (hint.letter && letterState(work, hint.letter) !== "open") return null;
  if (hint.times) {
    const times = openSlots(pipeline).map((slot) => slot.id.replace(/ \d+ /, " "));
    return { ...hint, detail: times.join(", ") };
  }
  if (columnId === "met") {
    const left = DATA.meet.goal.total - progressOf("meet", work).done;
    return left > 0 ? { ...hint, title: `${COUNT_WORDS[left] ?? left} to go` } : null;
  }
  if (columnId === "offer" && progressOf("job", work).talking !== 2) return null;
  if (columnId === "customer" && !cardsIn(work, "answered").some((c) => c.id === "harbor-health"))
    return null;
  if (columnId === "interview" && !cardsIn(work, columnId).some((c) => c.name === "Saffron Health"))
    return null;
  if (columnId === "offer" && offerSettled(work)) return null;
  if (columnId === "asked" && letterState(work, `${REMINDER}paulo-reis`) !== "open") return null;
  if (columnId === "asked" && cardsIn(work, "asked").length !== 2) return null;
  return hint;
}

export const BOARD_COPY: Record<
  PipelineKey,
  { tip: string; next: string[]; lost: string; lostTitle: string }
> = {
  find: {
    tip: "Every company you write to, from first email to customer",
    next: [
      "",
      "Moves on when they write back",
      "Moves on when they pick a time",
      "Moves on after the call",
      "Next: ask for one sentence for your website",
    ],
    lost: "See why they said no",
    lostTitle: "Who said no, and why",
  },
  job: {
    tip: "Every job you applied to, from note to offer",
    next: [
      "",
      "Moves on when they write back",
      "Moves on when a time is set",
      "Moves on when they decide",
      "If you say yes, it starts on 1 June",
    ],
    lost: "See why they said no",
    lostTitle: "Who said no, and why",
  },
  meet: {
    tip: "Everyone you write to, from first message to meeting",
    next: [
      "",
      "Moves on when they write back",
      "Moves on when a time is set",
      "Moves on after you talked",
      "Next: keep what you promised",
    ],
    lost: "See who said not now",
    lostTitle: "Who said not now",
  },
  map: {
    tip: "Every question you asked, until it is in your brief",
    next: [
      "",
      "Moves on when they write back",
      "Moves on when you keep it",
      "Shown in your brief with the name",
    ],
    lost: "See who we remind",
    lostTitle: "Who we remind",
  },
};
