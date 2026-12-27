import { PIPELINE_STAGES, type PipelineStage } from "@/lib/types/company";

export const STAGE_WORDS: Record<PipelineStage, string> = {
  researched: "Researched",
  contacted: "Contacted",
  responded: "Answered",
  interviewing: "Interview",
  closed: "Closed",
  rejected: "Not moving forward",
};

export const STAGE_HINTS: Record<PipelineStage, string> = {
  researched: "Not written to yet",
  contacted: "Waiting for their answer",
  responded: "They answered",
  interviewing: "Talking in interviews",
  closed: "Finished",
  rejected: "Ended without an offer",
};

export const STAGE_TONES: Record<PipelineStage, "neutral" | "amber" | "teal" | "success" | "rose"> =
  {
    researched: "neutral",
    contacted: "amber",
    responded: "teal",
    interviewing: "success",
    closed: "neutral",
    rejected: "rose",
  };

export function stageFrom(value: string | null): PipelineStage | undefined {
  return PIPELINE_STAGES.find((stage) => stage === value);
}
