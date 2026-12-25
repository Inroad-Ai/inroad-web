import type { RunAction } from "./actions-run";
import { REMINDER } from "./work-letters";
import type { PipelineKey } from "./types";

/** What the Ask panel offers to do, next to its questions. */
export const PANEL_ACTIONS: Record<PipelineKey, { name: string; action: RunAction }[]> = {
  find: [
    { name: "Write 3 emails", action: { kind: "ask", question: "Write 3 emails" } },
    { name: "Remind Larkspur", action: { kind: "message", id: `${REMINDER}larkspur-hotels` } },
    { name: "Add a company", action: { kind: "add" } },
  ],
  job: [
    { name: "Write 2 notes", action: { kind: "ask", question: "Write 2 notes" } },
    { name: "Remind Marlow", action: { kind: "message", id: `${REMINDER}marlow-energy` } },
    { name: "Add a job", action: { kind: "add" } },
  ],
  meet: [
    { name: "Write 2 messages", action: { kind: "ask", question: "Write 2 messages" } },
    { name: "Remind Ines", action: { kind: "message", id: `${REMINDER}ines-calder` } },
    { name: "Add a person", action: { kind: "add" } },
  ],
  map: [
    { name: "Read my question to Omar", action: { kind: "page", page: "write" } },
    { name: "Watch Lumen Sleep", action: { kind: "watch", name: "Lumen Sleep" } },
    { name: "Add a chart to my brief", action: { kind: "page", page: "brief" } },
  ],
};
