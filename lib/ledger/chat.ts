import { z } from "zod";

import { answerQuestion } from "./chat-answer";
import { EARLIER } from "./chat-suggest";
import type { Chat, Exchange } from "./chat-types";
import { chatSchema } from "./chat-types";
import { createStore } from "./create-store";
import { DATA } from "./data";
import { perPipeline } from "./per-pipeline";
import { workNow } from "./rules-order";
import type { PipelineKey } from "./types";
import { changeWork, historyEntry } from "./work";

/** A question asked from anywhere in the product, waiting for the chat page to answer it. */
export const pendingQuestion = createStore<{ question: string; about: string } | null>(null);

const chatsSchema = z.object({
  chats: z.array(chatSchema),
  /** The open chat. Empty means a new one that has no question yet. */
  open: z.string(),
  next: z.number(),
});
export type Chats = z.infer<typeof chatsSchema>;

function exchange(
  pipeline: PipelineKey,
  id: string,
  question: string,
  about: string,
  earlier: Exchange[] = [],
): Exchange {
  const work = workNow(pipeline);
  const answer = answerQuestion(pipeline, work, question, about, earlier.at(-1)?.answer);
  const asked = [...earlier.map((entry) => entry.question), question].map((text) =>
    text.toLowerCase(),
  );
  return {
    id,
    question,
    about,
    answer: {
      ...answer,
      followUps: answer.followUps.filter((next) => !asked.includes(next.toLowerCase())),
    },
    status: "reading",
    feedback: "",
    saved: false,
  };
}

const WHEN = ["Now", "Yesterday", "2 January", "29 December"];

const stores = perPipeline<Chats>("chats", chatsSchema, (pipeline) => ({
  chats: [DATA[pipeline].answer.question, ...EARLIER[pipeline]].map((question, index) => ({
    id: `first-${index}`,
    title: question,
    when: WHEN[index] ?? "",
    exchanges: [{ ...exchange(pipeline, `first-${index}-0`, question, ""), status: "done" }],
  })),
  open: "first-0",
  next: 1,
}));

export const chatStore = (pipeline: PipelineKey) => stores.of(pipeline);
export const openChat = ({ chats, open }: Chats): Chat | undefined =>
  chats.find((chat) => chat.id === open);

const changeChat = (pipeline: PipelineKey, id: string, change: (chat: Chat) => Chat) =>
  stores.change(pipeline, (state) => ({
    ...state,
    chats: state.chats.map((chat) => (chat.id === id ? change(chat) : chat)),
  }));

/** Asks in the open chat. Without one, the question starts a new chat. */
export function askQuestion(pipeline: PipelineKey, question: string, about = ""): void {
  stores.change(pipeline, (state) => {
    const chat = openChat(state);
    const id = `q-${state.next}`;
    const added = exchange(pipeline, id, question, about, chat?.exchanges);
    const next = { ...state, next: state.next + 1 };
    if (!chat)
      return {
        ...next,
        open: id,
        chats: [{ id, title: question, when: "Now", exchanges: [added] }, ...state.chats],
      };
    return {
      ...next,
      chats: state.chats.map((entry) =>
        entry.id === chat.id
          ? {
              ...entry,
              title: entry.title || question,
              when: "Now",
              exchanges: [
                ...entry.exchanges.map((old) =>
                  old.status === "reading" ? { ...old, status: "stopped" as const } : old,
                ),
                added,
              ],
            }
          : entry,
      ),
    };
  });
}

/** Asks an earlier question again in other words. What came after it goes away. Returns undo. */
export function askAgain(pipeline: PipelineKey, id: string, question: string): () => void {
  return stores.change(pipeline, (state) => ({
    ...state,
    next: state.next + 1,
    chats: state.chats.map((chat) => {
      const at = chat.exchanges.findIndex((entry) => entry.id === id);
      const old = chat.exchanges[at];
      if (!old) return chat;
      return {
        ...chat,
        title: at === 0 && chat.title === old.question ? question : chat.title,
        when: "Now",
        exchanges: [
          ...chat.exchanges.slice(0, at),
          exchange(pipeline, `q-${state.next}`, question, old.about, chat.exchanges.slice(0, at)),
        ],
      };
    }),
  }));
}

export const changeExchange = (pipeline: PipelineKey, id: string, part: Partial<Exchange>) =>
  stores.change(pipeline, (state) => ({
    ...state,
    chats: state.chats.map((chat) => ({
      ...chat,
      exchanges: chat.exchanges.map((entry) => (entry.id === id ? { ...entry, ...part } : entry)),
    })),
  }));

export const showChat = (pipeline: PipelineKey, open: string) =>
  stores.change(pipeline, (state) => ({ ...state, open }));
export const newChat = (pipeline: PipelineKey) => showChat(pipeline, "");
export const renameChat = (pipeline: PipelineKey, id: string, title: string) =>
  changeChat(pipeline, id, (chat) => ({ ...chat, title: title.trim() || chat.title }));
export const deleteChat = (pipeline: PipelineKey, id: string) =>
  stores.change(pipeline, (state) => ({
    ...state,
    open: state.open === id ? "" : state.open,
    chats: state.chats.filter((chat) => chat.id !== id),
  }));

/** Chats that hold the words, newest first. */
export function findChats(chats: Chat[], words: string): Chat[] {
  const wanted = words.trim().toLowerCase();
  if (!wanted) return chats;
  return chats.filter((chat) =>
    [chat.title, ...chat.exchanges.flatMap((entry) => [entry.question, entry.answer.text])].some(
      (text) => text.toLowerCase().includes(wanted),
    ),
  );
}

export const noteReport = (pipeline: PipelineKey, question: string) =>
  changeWork(pipeline, (work) => ({
    ...work,
    history: [historyEntry("You saved an answer as a report", question), ...work.history],
  }));
