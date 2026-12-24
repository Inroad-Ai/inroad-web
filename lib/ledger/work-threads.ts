import { DATA } from "./data";
import type { PipelineKey, Thread } from "./types";

/** Conversations beside the main one, by the id of their card. */
const MORE: Partial<Record<PipelineKey, Record<string, Thread>>> = {
  map: {
    "tess-moran": {
      who: "Tess Moran",
      role: "Head of Sales, Stillwater Mind",
      about: "One question about selling to employers",
      messages: [
        {
          from: "You",
          time: "30 Dec, 10:10",
          text: "You sell mental health support to employers. What do they ask you first?",
        },
        {
          from: "Tess Moran",
          time: "2 Jan, 16:40",
          text: "Employers ask us for proof, not price. They want to see that people come back after the first month.",
        },
      ],
      wants: [
        { ask: "Employers ask for proof", answer: "Price is not their first question" },
        { ask: "New: the first month counts", answer: "Nobody had told you this yet" },
      ],
      reply: [
        { text: "Thank you, Tess. Proof before price is new to me.", proofId: "M1" },
        {
          text: "May I quote you by name in a short brief for my team? I will send it to you first.",
          proofId: "Y1",
        },
      ],
      proofs: [
        { id: "M1", title: "Your map", quote: "Mental health is one of your five parts" },
        { id: "Y1", title: "Your brief", quote: "Due on Thursday" },
      ],
    },
  },
};

export const MAIN = "main";

export const threadFor = (pipeline: PipelineKey, id: string): Thread =>
  MORE[pipeline]?.[id] ?? DATA[pipeline].thread;

/** The id a thread is saved under. Unknown ones open the main conversation. */
export const threadId = (pipeline: PipelineKey, id: string) => (MORE[pipeline]?.[id] ? id : MAIN);

const TITLES: Record<PipelineKey, string> = {
  find: "Priya asks for a price",
  job: "Mara wants 30 minutes",
  meet: "Daniel offers two times",
  map: "Farah told you why",
};
export const threadTitle = (pipeline: PipelineKey, id: string) =>
  id === MAIN
    ? TITLES[pipeline]
    : `${threadFor(pipeline, id).who.split(" ")[0] ?? ""} answered your question`;

/** What they said, short enough to quote. */
export const threadQuote = (thread: Thread) =>
  `${thread.messages.at(-1)?.text.split(". ")[0]?.replace(/\.$/, "") ?? ""}.`;

export const threadCompany = (thread: Thread) => thread.role.split(", ").at(-1) ?? "";
