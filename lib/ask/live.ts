import type { ProvenanceKind } from "@/components/ui/Provenance";

import type { AskAnswer, AskBlock, AskItem, AskToolStep } from "./types";
import { readVisual } from "./visuals";

/** One live event from Ask Introlee's stream (inroad-agents via /api/ask). */
export type AskEvent = { type: string; seq?: number } & Record<string, unknown>;

export interface LiveAnswer {
  text: string;
  tools: AskToolStep[];
  blocks: AskBlock[];
  turnId: string | null;
  planId: string | null;
  done: boolean;
  error: string | null;
}

export function emptyLiveAnswer(): LiveAnswer {
  return { text: "", tools: [], blocks: [], turnId: null, planId: null, done: false, error: null };
}

// Company data comes from public registers and job boards.
const SOURCES: Record<string, ProvenanceKind> = { inroad_data: "public", web: "public" };

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function toItems(raw: unknown): AskItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const r = item as Record<string, unknown>;
    const href = str(r.href);
    // Only web links are rendered: anything else could run script.
    if (!/^https?:\/\//i.test(href)) return [];
    return [
      { title: str(r.title), sub: str(r.sub), href, source: SOURCES[str(r.source)] ?? "unknown" },
    ];
  });
}

function settleTool(
  tools: AskToolStep[],
  tool: string,
  patch: Partial<AskToolStep>,
): AskToolStep[] {
  const index = tools.findLastIndex((t) => t.tool === tool && t.state === "running");
  if (index === -1) return tools;
  return tools.map((t, i) => (i === index ? { ...t, ...patch } : t));
}

/** Pure: the answer after one event. Unknown events change nothing. */
export function applyAskEvent(answer: LiveAnswer, event: AskEvent): LiveAnswer {
  switch (event.type) {
    case "turn.started":
      return { ...answer, turnId: str(event.turn_id) || answer.turnId };
    case "message.delta":
      return { ...answer, text: answer.text + str(event.text) };
    case "tool.started":
      return {
        ...answer,
        tools: [
          ...answer.tools,
          {
            tool: str(event.tool),
            label: str(event.label),
            detail: str(event.args_summary),
            state: "running",
          },
        ],
      };
    case "tool.progress": {
      const name = str(event.tool);
      const at = answer.tools
        .map((t) => t.tool === name && t.state === "running")
        .lastIndexOf(true);
      if (at < 0 || !str(event.detail)) return answer;
      return {
        ...answer,
        tools: answer.tools.map((t, i) =>
          i === at ? { ...t, steps: [...(t.steps ?? []), str(event.detail)] } : t,
        ),
      };
    }
    case "tool.completed":
      return {
        ...answer,
        tools: settleTool(answer.tools, str(event.tool), {
          state: "done",
          detail: str(event.summary),
        }),
      };
    case "tool.failed":
      return {
        ...answer,
        tools: settleTool(answer.tools, str(event.tool), {
          state: "failed",
          detail: "Could not finish",
        }),
      };
    case "block": {
      const block = (event.block ?? {}) as Record<string, unknown>;
      if (block.kind === "items") {
        const items = toItems(block.items);
        return items.length
          ? { ...answer, blocks: [...answer.blocks, { kind: "items", items }] }
          : answer;
      }
      if (block.kind === "draft" && str(block.body)) {
        return {
          ...answer,
          blocks: [
            ...answer.blocks,
            {
              kind: "draft",
              subject: str(block.subject),
              body: str(block.body),
              personName: str(block.personName),
              company: str(block.company),
            },
          ],
        };
      }
      if (block.kind === "project" && str(block.projectId)) {
        return {
          ...answer,
          blocks: [
            ...answer.blocks,
            { kind: "project", projectId: str(block.projectId), name: str(block.name) },
          ],
        };
      }
      if (block.kind === "text" && str(block.text)) {
        return { ...answer, blocks: [...answer.blocks, { kind: "text", text: str(block.text) }] };
      }
      const visual = readVisual(block);
      return visual ? { ...answer, blocks: [...answer.blocks, visual] } : answer;
    }
    case "approval.required": {
      const block = (event.block ?? {}) as Record<string, unknown>;
      return {
        ...answer,
        blocks: [
          ...answer.blocks,
          {
            kind: "confirm",
            confirm: {
              approvalId: str(event.approval_id),
              title: str(block.title),
              detail: str(block.detail),
              action: str(block.action),
            },
          },
        ],
      };
    }
    case "workflow.started":
      return { ...answer, planId: str(event.plan_id) || answer.planId };
    case "turn.completed":
      return { ...answer, done: true };
    case "error":
      return { ...answer, done: true, error: str(event.code) || "error" };
    default:
      return answer;
  }
}

/** The live answer as the panel's AskAnswer. */
export function toAnswer(live: LiveAnswer): AskAnswer {
  const blocks: AskBlock[] = live.text
    ? [{ kind: "text", text: live.text }, ...live.blocks]
    : live.blocks;
  return {
    blocks,
    followUps: [],
    tools: live.tools,
    streaming: !live.done,
    error: live.error ?? undefined,
    planId: live.planId ?? undefined,
  };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A goal id the API knows, or null: sample-data goals ("goal-1") are local only. */
export function askGoalId(id: string | null | undefined): string | null {
  return id && UUID.test(id) ? id : null;
}

const ERROR_MESSAGES: Record<string, string> = {
  llm_rate_limited: "The AI model is at its usage limit right now. Try again in a little while.",
  llm_user_key_rejected:
    "Your own AI key was rejected. Update it in Settings, under Integrations, then ask again.",
  llm_not_configured: "No AI model is set up for Ask Introlee yet.",
  thread_busy: "Still finishing your last message. Send this again in a moment.",
  ask_file_not_found: "We no longer have that file. Attach it again, then ask.",
  ask_files_too_large: "Those files are too long to read together. Send fewer at a time.",
  too_many_files: "This chat holds as many files as it can. Start a new question for more.",
};

/** What the person reads for a turn's error code. */
export function askErrorMessage(code: string): string {
  return ERROR_MESSAGES[code] ?? "Something went wrong on our side. Try asking again.";
}
