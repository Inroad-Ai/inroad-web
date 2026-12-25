import { connectionStores } from "./connections-store";
import { settingsStores } from "./settings-store";
import type { PipelineKey } from "./types";
import { workStore } from "./work";
import { answerStores } from "./work-reply";
import { receiverOf, sendStop } from "./work-send";
import type { SendStop } from "./work-send";

/** Why moving this card on can not send its message. Null when nothing has to be asked. */
export function stopForCard(
  pipeline: PipelineKey,
  cardId: string,
  columnId: string,
): SendStop | null {
  const work = workStore(pipeline).get();
  const [first] = work.board;
  if (!first || first.id === columnId || !first.cards.some((card) => card.id === cardId))
    return null;
  const message = work.messages.find((entry) => entry.id === cardId);
  if (!message || (message.status !== "waiting" && message.status !== "scheduled")) return null;
  return sendStop(
    {
      settings: settingsStores.of(pipeline).get(),
      connections: connectionStores.of(pipeline).get(),
      work,
      answers: answerStores.of(pipeline).get(),
    },
    receiverOf(message.id, message.about, message.draft),
  );
}

/** The reason in one sentence, for the question on the board. */
export function stopReason(stop: SendStop): string {
  if (stop.kind === "left") return `${stop.entry} is on your list of people we never write to.`;
  if (stop.kind === "limit")
    return `Today is full. You let ${stop.most} ${stop.most === 1 ? "message" : "messages"} go out in a day.`;
  return stop.connected
    ? "Your email stopped working, so InRoad can not send it."
    : "Your email is not connected, so InRoad can not send it.";
}

export const placeArg = (cardId: string, columnId: string, at: number) =>
  JSON.stringify([cardId, columnId, at]);

export function placeFrom(arg = ""): { cardId: string; columnId: string; at: number } | null {
  try {
    const parts: unknown = JSON.parse(arg);
    if (!Array.isArray(parts)) return null;
    const [cardId, columnId, at]: unknown[] = parts;
    return typeof cardId === "string" && typeof columnId === "string" && typeof at === "number"
      ? { cardId, columnId, at }
      : null;
  } catch {
    return null;
  }
}
