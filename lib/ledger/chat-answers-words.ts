import { answer, bold, button, count, join, quoted, small } from "./chat-facts";
import type { AskFacts } from "./chat-facts";
import type { Answer } from "./chat-types";
import { waitingMessages } from "./work";
import type { Message } from "./work";

const wordsIn = (lines: { text: string }[]) =>
  lines
    .map((line) => line.text)
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
const openIt = (message: Message) =>
  button(`Open the ${message.about} text`, "mail", { kind: "message", id: message.id });

/** Help with the message on screen, or with the first one that waits. */
function draftHelp(facts: AskFacts): Answer | null {
  const { q, info, work } = facts;
  if (
    !/this person|line true|sound like me|shorter|warmer|make it (short|sound|warm|simpl)|rewrite|first line|who else could i/.test(
      q,
    )
  )
    return null;
  const message = facts.messages[0] ?? waitingMessages(work)[0];
  if (!message)
    return answer(`No ${info.draftWord} waits right now, so there is nothing to change.`, {
      steps: [`Looked for a ${info.draftWord}`],
    });
  const { draft } = message;
  const proofs = draft.groups.flatMap((group) => group.proofs);
  const steps = [`Read the ${info.draftWord} to ${draft.to}`];
  if (/this person/.test(q))
    return answer(
      `${bold(draft.to)} is ${draft.role}. ${proofs[0] ? `We chose them because of this: “${proofs[0].quote}”` : ""}`,
      { steps, buttons: [openIt(message)], followUps: ["Is every line true?"] },
    );
  if (/line true/.test(q)) {
    const rows = draft.body.map((line) => {
      const proof = proofs.find((entry) => entry.id === line.proofId);
      return {
        name: line.text,
        why: proof ? `${proof.title}. ${proof.source}` : "Your own words, no source needed",
      };
    });
    const backed = draft.body.filter((line) =>
      proofs.some((proof) => proof.id === line.proofId),
    ).length;
    return answer(
      `${bold(`${backed} of ${draft.body.length} lines`)} have a source. We left this out because we could not prove it: “${draft.leftOut.text}”`,
      {
        steps: [...steps, "Checked each line"],
        list: { title: "Line by line", rows },
        buttons: [openIt(message)],
      },
    );
  }
  if (/who else/.test(q)) {
    const rest = waitingMessages(work)
      .filter((entry) => entry.id !== message.id)
      .slice(0, 4);
    return answer(
      rest.length
        ? `${bold(rest[0]?.draft.to ?? "")} is next. ${count(rest.length, "more text")} ready to read.`
        : "Nobody else is ready yet. We can look for more.",
      {
        steps: [`Read your ${info.draftWord}s`],
        list: {
          title: "Ready to read",
          rows: rest.map((entry) => ({
            name: entry.draft.to,
            why: entry.about,
            action: { kind: "message", id: entry.id },
          })),
        },
        buttons: [button(facts.data.verbs.more, "search", { kind: "panel", panel: "more" })],
      },
    );
  }
  const text = [draft.greeting, ...draft.short.map((line) => line.text)].join("\n");
  if (/sound like me/.test(q)) {
    const plain = draft.body[0]?.text ?? "";
    return answer(
      `Say it as you would out loud. Start with “${draft.greeting}” and then only this: “${draft.short[0]?.text ?? plain}” Then change one word that you would never use.`,
      {
        steps: [...steps, "Read how you write"],
        buttons: [
          openIt(message),
          button("Change how we write", "edit", { kind: "page", page: "words" }),
        ],
      },
    );
  }
  const first = /first line|warmer/.test(q);
  return answer(
    first
      ? `Try this as the first line: “${draft.short[0]?.text ?? draft.body[0]?.text ?? ""}” It is plain and starts with them, not with you.`
      : `Here is a shorter one, ${wordsIn(draft.short)} words in place of ${wordsIn(draft.body)}:\n${text}`,
    {
      steps,
      buttons: [button("Copy this text", "copy", { kind: "copy", text }), openIt(message)],
      followUps: ["Is every line true?"],
    },
  );
}

function replyHelp(facts: AskFacts): Answer | null {
  if (!/really want|my answer|ask next|not say|another way/.test(facts.q)) return null;
  const map = facts.pipeline === "map";
  const { thread, prep } = facts.data;
  const steps = [`Read what ${thread.who} wrote`];
  const buttons = [
    button("Open the answer", "edit", { kind: "page" as const, page: "reply" as const }),
  ];
  if (/warmer/.test(facts.q)) {
    const [start = "", ...rest] = thread.reply.map((line) => line.text);
    const thanks = /thank/i.test(start) ? "" : "Thank you for writing back so quickly. ";
    const text = [`${thanks}${start}`, ...rest, "I look forward to hearing from you."].join("\n");
    return answer(`Here is a warmer answer to ${bold(thread.who)}:\n${text}`, {
      steps: [...steps, "Read your answer"],
      buttons: [button("Copy this text", "copy", { kind: "copy", text }), ...buttons],
      followUps: ["Is my answer too long?"],
    });
  }
  if (/really want/.test(facts.q) && map)
    return answer(
      `${bold(thread.who)} asks for nothing back. They tell you two things: ${join(
        thread.wants.map((want) =>
          small(want.ask.startsWith("New: ") ? want.ask.slice(5) : want.answer),
        ),
      )}. Say thank you and ask if you may quote them.`,
      {
        steps,
        list: {
          title: "What they told you",
          rows: thread.wants.map((want) => ({ name: want.ask, why: want.answer })),
        },
        buttons,
        followUps: ["Is my answer too long?", "What could they ask next?"],
      },
    );
  if (/really want/.test(facts.q))
    return answer(
      `${bold(thread.who)} asks for ${count(thread.wants.length, "thing")}: ${join(thread.wants.map((want) => `“${want.ask}”`))}. Your answer covers ${thread.wants.length === 2 ? "both" : "all of them"}.`,
      {
        steps,
        list: {
          title: "What they want",
          rows: thread.wants.map((want) => ({ name: want.ask, why: want.answer })),
        },
        buttons,
        followUps: ["Is my answer too long?", "What could they ask next?"],
      },
    );
  if (/ask next/.test(facts.q))
    return answer(
      prep
        ? `Most likely this: ${bold(prep.questions[0]?.ask ?? "")} Have your answer ready.`
        : `They may ask who else you talk to, and what you will do with their words.`,
      {
        steps,
        ...(prep
          ? {
              list: {
                title: "They may ask",
                rows: prep.questions.map((entry) => ({ name: entry.ask, why: entry.answer })),
              },
            }
          : {}),
        buttons,
      },
    );
  if (/not say/.test(facts.q))
    return answer(
      `Do not promise what you cannot prove, and do not name other people without a yes. You said never: ${join(facts.data.rules.never.map(small))}.`,
      { steps: [...steps, "Read your rules"], buttons },
    );
  const words = wordsIn(thread.reply);
  if (/another way/.test(facts.q))
    return answer(
      `Shorter, and only the first point: “${thread.reply[0]?.text ?? ""}” Then ask one question back.`,
      {
        steps,
        buttons: [
          button("Copy this text", "copy", { kind: "copy", text: thread.reply[0]?.text ?? "" }),
          ...buttons,
        ],
      },
    );
  return answer(
    `It has ${bold(`${words} words`)}. ${words > 60 ? "You can cut the last line." : "That is short enough. It answers every question they asked."}`,
    { steps: [...steps, "Counted the words"], buttons },
  );
}

function talkHelp(facts: AskFacts): Answer | null {
  if (
    !/practi[cs]e|other side|weakest|short story|interview|questions (for|to ask)|first questions/.test(
      facts.q,
    )
  )
    return null;
  const { prep } = facts.data;
  if (!prep)
    return answer(
      "You have no call planned here, so there is nothing to practise. I can help you ask people instead.",
      {
        steps: ["Looked at your calendar"],
        buttons: [button("Open your questions", "chat", { kind: "page", page: "board" })],
      },
    );
  const steps = [`Read about ${prep.who}`, "Read your notes for the call"];
  const buttons = [
    button("Practise out loud", "mic", { kind: "voice" }),
    button("Open your notes", "cal", { kind: "page", page: "prep" }),
  ];
  if (/questions/.test(facts.q))
    return answer(
      `Ask ${bold(prep.who)} one real question, then listen. Your goal: ${small(prep.goal)}.`,
      {
        steps,
        list: {
          title: "Good questions",
          rows: prep.say.map((entry) => ({ name: entry.title, why: entry.why })),
        },
        buttons: buttons.slice(1),
      },
    );
  if (/weakest/.test(facts.q)) {
    const open = prep.todo.filter((entry) => !entry.done);
    return answer(
      open.length
        ? `Your weakest point is what is not done yet: ${bold(small(open[0]?.text ?? ""))}.`
        : `Everything on your list is done. ${bold(prep.questions[0]?.ask ?? "")} is still the hardest question.`,
      { steps, buttons },
    );
  }
  if (/story/.test(facts.q))
    return answer(
      `Use this one: “${facts.data.done.quote.text}” ${facts.data.done.quote.from}. It takes ten seconds to tell.`,
      {
        steps: [...steps, "Looked for something people said"],
        buttons,
      },
    );
  return answer(
    `I play ${bold(prep.who)}. First question: ${bold(prep.questions[0]?.ask ?? "")} Say your answer out loud, then look at the good answers here.`,
    {
      steps,
      list: {
        title: "Questions and good answers",
        rows: prep.questions.map((entry) => ({ name: entry.ask, why: entry.answer })),
      },
      buttons,
      followUps: ["Which point is weakest?", "Add a short story"],
    },
  );
}

function thisPage(facts: AskFacts): Answer | null {
  if (/one line|simple words|two lines/.test(facts.q)) {
    const { report, goal, pageNames } = facts.data;
    return answer(
      `${bold(report.title)}. You have ${goal.done} of ${goal.total}: ${small(goal.name)}. The rest is on ${pageNames.board}.`,
      {
        steps: ["Read your reports"],
        buttons: [button("Open reports", "bars", { kind: "page", page: "reports" })],
      },
    );
  }
  if (/what should i (change|do about)/.test(facts.q)) {
    if (facts.pipeline === "map")
      return answer(
        `Look less at ${bold("Insurance")}, where nothing is new since June. Look more at ${bold("clinic software")}. It grows almost as fast as remote monitoring and has more room.`,
        {
          steps: ["Read your reports", "Compared your 5 parts"],
          buttons: [button("Change how we choose", "filter", { kind: "page", page: "rules" })],
        },
      );
    const best = facts.data.report.reasons.bars[0];
    return answer(
      `Do more of what works: ${quoted(best?.name ?? "")}, ${best?.label ?? ""} answered. Do less of ${quoted(facts.data.report.reasons.bars.at(-1)?.name ?? "")}.`,
      {
        steps: ["Read your reports"],
        buttons: [button("Change how we choose", "filter", { kind: "page", page: "rules" })],
      },
    );
  }
  return null;
}

export const WORD_ANSWERS = [replyHelp, draftHelp, talkHelp];
export const explainPage = thisPage;
