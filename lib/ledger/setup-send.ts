import { INFO } from "./data";
import { idOf, rowFacts } from "./setup-letters";
import type { FinishedLetter } from "./setup-letters";
import type { BoardCard, Draft, PipelineKey } from "./types";
import { changeWork, log, moveCard, sendMessage, setStage, workStore } from "./work";
import type { Message, Work } from "./work";

export const SEND_AT = "Tomorrow at 09:00";

/** The card and message that stand for a row in the pipeline. */
export const messageId = (pipeline: PipelineKey, row: number, draft: Draft | null) => {
  const { about } = rowFacts(pipeline, row);
  return idOf(pipeline === "map" && draft ? draft.to : about);
};

export const messageOf = (work: Work, id: string): Message | undefined =>
  work.messages.find((entry) => entry.id === id);

/** Puts a written message in the first board column, once. */
export function keepMessage(pipeline: PipelineKey, row: number, draft: Draft): void {
  const id = messageId(pipeline, row, draft);
  if (messageOf(workStore(pipeline).get(), id)) return;
  const { about, why } = rowFacts(pipeline, row);
  const name = pipeline === "map" ? draft.to : about;
  changeWork(pipeline, (work) => {
    const column = work.board[0];
    if (!column) return work;
    const known = work.board.some((entry) => entry.cards.some((card) => card.id === id));

    const label = `Read the ${INFO[pipeline].draftWord}`;
    const card: BoardCard = {
      id,
      name,
      sub: pipeline === "map" ? draft.subject : why,
      label,
      action: { kind: "page", page: "write" },
      when: "Today",
      tone: "",
    };
    const board = known
      ? moveCard(work, id, column.id).board
      : work.board.map((entry, index) =>
          index === 0 ? { ...entry, cards: [card, ...entry.cards] } : entry,
        );
    const message: Message = {
      id,
      about: name,
      when: "Today",
      status: "waiting",
      sendAt: "",
      draft,
    };
    const stage = pipeline === "job" ? "Ready" : "Written";
    return setStage({ ...work, board, messages: [message, ...work.messages] }, name, stage);
  });
}

/** Saves the words as they stand now, so every other page shows the same text. */
export function saveWords(
  pipeline: PipelineKey,
  id: string,
  draft: Draft,
  letter: FinishedLetter,
): void {
  const body = letter.lines.map(({ text, proofId }) => ({ text, proofId }));
  const next: Draft = { ...draft, subject: letter.subject, greeting: letter.greeting, body };
  const saved = messageOf(workStore(pipeline).get(), id);
  if (!saved || JSON.stringify(saved.draft) === JSON.stringify(next)) return;
  changeWork(pipeline, (work) => ({
    ...work,
    messages: work.messages.map((entry) => (entry.id === id ? { ...entry, draft: next } : entry)),
  }));
}

export const sendNow = (pipeline: PipelineKey, id: string) => sendMessage(pipeline, id);
export const sendLater = (pipeline: PipelineKey, id: string) => sendMessage(pipeline, id, SEND_AT);

export const stopSending = (pipeline: PipelineKey, id: string, to: string) =>
  changeWork(pipeline, (work) =>
    log(
      {
        ...work,
        messages: work.messages.map((entry) =>
          entry.id === id ? { ...entry, status: "waiting" as const, sendAt: "" } : entry,
        ),
      },
      `You stopped the message to ${to}`,
      "It waits for you again",
    ),
  );

/** Takes a result out of the pipeline and writes down why. */
export function leaveOut(
  pipeline: PipelineKey,
  row: number,
  id: string,
  reason: string,
): () => void {
  const { about } = rowFacts(pipeline, row);
  return changeWork(pipeline, (work) => {
    const next: Work = {
      ...work,
      messages: work.messages.map((entry) =>
        entry.id === id ? { ...entry, status: "skipped" as const } : entry,
      ),
      board: work.board.map((column) => ({
        ...column,
        cards: column.cards.filter((card) => card.id !== id),
      })),
    };
    return log(
      setStage(next, about, "Not a fit"),
      `You left out ${about}`,
      reason || "No reason given",
    );
  });
}

export const note = (pipeline: PipelineKey, title: string, detail: string) =>
  changeWork(pipeline, (work) => log(work, title, detail));

/** Tells the person on Home and in Notifications that the first message is ready. */
export const announceReady = (pipeline: PipelineKey, to: string, email: string): void => {
  const id = "setup-ready";
  changeWork(pipeline, (work) =>
    work.notifications.some((entry) => entry.id === id)
      ? work
      : {
          ...work,
          notifications: [
            {
              id,
              title: `Your first ${INFO[pipeline].draftWord} is ready`,
              text: `To ${to}. We emailed ${email || "you"} too`,
              time: "Just now",
              icon: "mail",
              label: "Read it",
              action: { kind: "page", page: "write" },
              fresh: true,
            },
            ...work.notifications,
          ],
        },
  );
};
