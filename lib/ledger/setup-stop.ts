import { connectionStores } from "./connections-store";
import { createStore } from "./create-store";
import { settingsStores } from "./settings-store";
import { messageOf } from "./setup-send";
import type { PipelineKey } from "./types";
import { workStore } from "./work";
import { answerStores } from "./work-reply";
import { receiverOf, sendStop } from "./work-send";
import type { SendState, SendStop } from "./work-send";

/** The message that did not go when the person pressed Send, and the time they asked for. */
export const triedStore = createStore<{ id: string; sendAt: string } | null>(null);

const stateNow = (pipeline: PipelineKey): SendState => ({
  settings: settingsStores.of(pipeline).get(),
  connections: connectionStores.of(pipeline).get(),
  work: workStore(pipeline).get(),
  answers: answerStores.of(pipeline).get(),
});

function stopFor(state: SendState, id: string, sendAt: string): SendStop | null {
  const message = messageOf(state.work, id);
  if (!message) return null;
  return sendStop(state, receiverOf(id, message.about, message.draft), sendAt);
}

export const isLeftOut = (pipeline: PipelineKey, id: string) =>
  stopFor(stateNow(pipeline), id, "")?.kind === "left";

/** Asks before anything leaves, and remembers a no so the page can say why. */
export function mayGo(pipeline: PipelineKey, id: string, sendAt = ""): boolean {
  const free = !stopFor(stateNow(pipeline), id, sendAt);
  triedStore.set(free ? null : { id, sendAt });
  return free;
}

/** The reason to show: after Send was pressed, or at once when a planned message can not go. */
export function shownStop(
  state: SendState,
  id: string,
  tried: { id: string; sendAt: string } | null,
): SendStop | null {
  const message = messageOf(state.work, id);
  if (!message || message.status === "sent") return null;
  if (tried?.id === id) return stopFor(state, id, tried.sendAt);
  const planned = message.status === "scheduled" ? stopFor(state, id, message.sendAt) : null;
  return planned?.kind === "limit" ? null : planned;
}
