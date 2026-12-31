/** The features a user may point at their own provider key, in one place so
 * the picker, labels and copy never drift. Mirrors app/schemas/llm.py's
 * LLMPurpose; resume parsing is not one, it always runs on IntroLee's model. */

import type { LlmAssignmentProvider, LlmPurpose } from "@/lib/api-client/client";

export interface LlmPurposeMeta {
  id: LlmPurpose;
  label: string;
  hint: string;
}

export const LLM_PURPOSES: LlmPurposeMeta[] = [
  {
    id: "outreach_draft",
    label: "Outreach drafts",
    hint: "Writes your outreach emails and LinkedIn messages.",
  },
  {
    id: "agent_concierge",
    label: "Ask IntroLee",
    hint: "Answers your questions and proposes changes for you to approve.",
  },
  {
    id: "agent_planner",
    label: "Planning",
    hint: "Decides how IntroLee works on each of your pipelines.",
  },
  {
    id: "agent_writer",
    label: "Agent writing",
    hint: "Writes summaries and notes for your pipelines.",
  },
  {
    id: "agent_reader",
    label: "Quick reads",
    hint: "Short, low-cost reads such as summarising a long chat.",
  },
];

/** Display names for the providers a user can bring a key for. */
export const LLM_PROVIDER_LABELS: Record<LlmAssignmentProvider, string> = {
  openai: "OpenAI",
  groq: "Groq",
  modelscope: "ModelScope",
  gemini: "Gemini",
  // Named with its maker: "Grok" and "Groq" are easy to mix up.
  xai: "Grok (xAI)",
  claude: "Claude",
};
