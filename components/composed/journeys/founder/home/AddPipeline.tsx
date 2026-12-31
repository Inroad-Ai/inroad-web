"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { GoalForm } from "@/components/composed/journeys/GoalForm";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Modal } from "@/components/ui/Modal";
import { journeyAvailable } from "@/lib/features";
import type { JourneyKey } from "@/lib/workspace/types";

const OTHERS: { journey: JourneyKey; label: string }[] = [
  { journey: "job_seeker", label: "Find a job" },
  { journey: "meet_people", label: "Meet people" },
  { journey: "explore", label: "Explore the market" },
];

/** A button for each other pipeline, opening the one question with the path already picked. */
export function AddPipeline() {
  const router = useRouter();
  const [chosen, setChosen] = useState<(typeof OTHERS)[number] | null>(null);
  return (
    <>
      <div className="flex flex-wrap gap-2">
        {OTHERS.filter((each) => journeyAvailable(each.journey)).map((each) => (
          <Button
            key={each.journey}
            size="sm"
            variant="quiet"
            icon={<Ic n="plus" size="s" />}
            onClick={() => setChosen(each)}
          >
            {each.label}
          </Button>
        ))}
      </div>
      <Modal open={chosen !== null} onClose={() => setChosen(null)} title={chosen?.label ?? ""}>
        {chosen ? (
          <GoalForm
            plain
            key={chosen.journey}
            journey={chosen.journey}
            title={chosen.label}
            intro="Say it in one sentence and we open the pipeline."
            onAdded={() => {
              setChosen(null);
              router.push("/overview");
            }}
            onCancel={() => setChosen(null)}
          />
        ) : null}
      </Modal>
    </>
  );
}
