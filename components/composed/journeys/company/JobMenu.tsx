"use client";

import { Menu, type MenuItem } from "@/components/ui/Menu";
import type { MatchRatings } from "@/lib/match-ratings";
import { PIPELINE_STAGES, type PipelineStage } from "@/lib/types/company";
import { STAGE_WORDS } from "@/lib/workspace/stage-words";

/** Everything done to a job less often than applying or writing, in one place. */
export function JobMenu({
  companyId,
  stage,
  onStage,
  saved,
  onSave,
  ratings,
  reading,
  onReadAgain,
}: {
  companyId: string;
  stage: PipelineStage;
  onStage: (next: PipelineStage) => void;
  saved: boolean;
  onSave: () => void;
  ratings: MatchRatings;
  reading: boolean;
  onReadAgain: () => void;
}) {
  const rating = ratings.get(companyId, "");
  const busy = ratings.isPending(companyId, "");
  const rated: MenuItem[] = rating
    ? [
        {
          key: "undo",
          label: rating.verdict === "up" ? "Undo good fit" : "Undo not for me",
          disabled: busy,
          onSelect: () => void ratings.undo(companyId, ""),
        },
      ]
    : [
        {
          key: "up",
          label: "Good fit",
          disabled: busy,
          onSelect: () => void ratings.rate(companyId, "", "up"),
        },
        {
          key: "down",
          label: "Not for me",
          disabled: busy,
          onSelect: () => void ratings.rate(companyId, "", "down"),
        },
      ];

  return (
    <Menu
      label="More for this job"
      trigger="More"
      items={[
        { key: "save", label: saved ? "Remove from saved" : "Save", onSelect: onSave },
        ...rated,
        ...PIPELINE_STAGES.filter((id) => id !== stage).map((id) => ({
          key: id,
          label: `Move to ${STAGE_WORDS[id]}`,
          onSelect: () => onStage(id),
        })),
        {
          key: "read",
          label: reading ? "Reading the company again" : "Read the company again",
          disabled: reading,
          onSelect: onReadAgain,
        },
      ]}
    />
  );
}
