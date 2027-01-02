"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { GoalDialog } from "@/components/composed/dashboard/GoalDialog";
import { ToldSection } from "@/components/composed/live-search/ToldSection";
import { YOURS } from "@/lib/explore/industry-steps";
import { useGoals } from "@/lib/workspace/goals";

/** The industry the person asked for, and the way to ask for another. */
export function YourIndustry({ name, line }: { name: string; line?: string | null }) {
  const router = useRouter();
  const { active } = useGoals();
  const [editing, setEditing] = useState(false);
  return (
    <>
      <ToldSection
        id={YOURS.id}
        title={YOURS.label}
        name={name}
        line={line}
        change="Change your industry"
        onChange={() => setEditing(true)}
      />
      {editing && active ? (
        <GoalDialog
          goal={active}
          onClose={() => setEditing(false)}
          onChanged={() => {
            setEditing(false);
            router.push("/overview");
          }}
        />
      ) : null}
    </>
  );
}
