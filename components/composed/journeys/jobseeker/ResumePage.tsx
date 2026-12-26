"use client";

import { useSearchParams } from "next/navigation";

import { PageHeader } from "@/components/ui/PageHeader";
import { FEATURES } from "@/lib/features";

import { JobGoalGate } from "./JobGoalGate";
import { MainResume } from "./MainResume";
import { ResumeRail } from "./ResumeRail";
import { TailorPanel } from "./TailorPage";

export function ResumePage() {
  const id = useSearchParams().get("company");
  return (
    <>
      <PageHeader
        title="Your resume"
        icon="file"
        info="Your resume, your career story, and a version for each job."
      />
      <JobGoalGate>
        <div
          className={`grid grid-cols-1 gap-6 ${FEATURES.tailor ? "lg:grid-cols-[16rem_1fr]" : ""}`}
        >
          {FEATURES.tailor ? <ResumeRail current={id} /> : null}
          <div className="min-w-0">
            {id && FEATURES.tailor ? <TailorPanel key={id} id={id} /> : <MainResume />}
          </div>
        </div>
      </JobGoalGate>
    </>
  );
}
