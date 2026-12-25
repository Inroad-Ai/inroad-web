import { nextStep } from "./chat-answers-items";
import { answer, bold, button, readList, small } from "./chat-facts";
import type { AskFacts } from "./chat-facts";
import type { Answer } from "./chat-types";

/** "What should I say to Mei?": the words, not who they are. */
function whatToSay(facts: AskFacts): Answer | null {
  const { q, items, messages, data } = facts;
  if (
    !/what (should|could|can|do|would) i (say|tell|write|ask)|how (should|do|can) i (start|begin)/.test(
      q,
    )
  )
    return null;
  const { thread, prep } = data;
  const item = items[0];
  const name = (who: string) =>
    [item?.name, item?.person, messages[0]?.draft.to].some((entry) => entry === who);
  if (name(thread.who))
    return answer(
      `${bold(thread.who)} wrote to you, so answer that first. Say this:\n${thread.reply.map((line) => `“${line.text}”`).join("\n")}`,
      {
        steps: [`Read what ${thread.who} wrote`],
        buttons: [button("Open the answer", "edit", { kind: "page", page: "reply" })],
        followUps: ["What could they ask next?"],
      },
    );
  if (prep && name(prep.who))
    return answer(
      `Your call with ${bold(prep.who)} is on ${prep.when}. Say these things, in this order.`,
      {
        steps: [`Read about ${prep.who}`, "Read your notes for the call"],
        list: {
          title: "What to say",
          rows: prep.say.map((entry) => ({ name: entry.title, why: entry.why })),
        },
        buttons: [button("Open your notes", "cal", { kind: "page", page: "prep" })],
        followUps: ["Which point is weakest?"],
      },
    );
  const message = messages[0];
  if (message)
    return answer(
      `Say this to ${bold(message.draft.to)}, and no more:\n${message.draft.short.map((line) => `“${line.text}”`).join("\n")}`,
      {
        steps: [`Read the ${facts.info.draftWord} to ${message.draft.to}`],
        buttons: [
          button(`Read the whole ${facts.info.draftWord}`, "mail", {
            kind: "message",
            id: message.id,
          }),
        ],
        followUps: ["Is every line true?"],
      },
    );
  if (!item) return null;
  return answer(
    `Start with what you saw: ${bold(small(item.why))}. Then say in one line what you can do for ${item.name}, and end with one easy question.`,
    { steps: [`Read ${item.name}`], buttons: [nextStep(facts, item).button] },
  );
}

/** "Who do I owe a reply?" */
function owed({ q, data, work }: AskFacts): Answer | null {
  if (!/\bowe\b|waits? for my (answer|reply)|who (should|must) i answer/.test(q)) return null;
  const { thread, pageNames } = data;
  const waits = work.board[2]?.cards.some(
    (card) => thread.role.includes(card.name) || card.name === thread.who,
  );
  if (!waits)
    return answer("Nobody. You answered everyone who wrote to you.", {
      steps: [`Read your ${pageNames.board.toLowerCase()}`],
    });
  return answer(
    `${bold(thread.who)} waits for you. They wrote: “${thread.messages.at(-1)?.text ?? ""}”`,
    {
      steps: ["Read who answered", "Looked for what you have not answered"],
      buttons: [button("Open the answer", "edit", { kind: "page", page: "reply" })],
      followUps: ["What do they really want?"],
    },
  );
}

/** Introductions to anybody but the one the design tells about. */
function introduce(facts: AskFacts): Answer | null {
  const item = facts.items[0];
  if (facts.pipeline !== "meet" || !item || !/introduce/.test(facts.q)) return null;
  return answer(
    `I see nobody in your list who can introduce you to ${bold(item.name)}. Write to them yourself. What you have in common: ${small(item.fit)}.`,
    {
      steps: [readList(facts), "Looked for shared talks and teams"],
      buttons: [nextStep(facts, item).button],
    },
  );
}

export const SAY_ANSWERS = [whatToSay, owed, introduce];
