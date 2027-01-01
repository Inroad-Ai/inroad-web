"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";

import { RecordSkeleton } from "@/components/composed/screen/Skeletons";
import { SidePanel } from "@/components/ui/SidePanel";
import { useGoals } from "@/lib/workspace/goals";

import { DrawerFrame } from "./DrawerFrame";
import { FounderPersonDrawer } from "./FounderPersonDrawer";
import { MeetPersonDrawer } from "./MeetPersonDrawer";
import { WorkPersonDrawer } from "./WorkPersonDrawer";

export function PersonDrawer() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const search = useSearchParams().toString();
  const { active, goalsLoaded, goalsFailed } = useGoals();
  const close = () => router.push(`/contacts${search ? `?${search}` : ""}`, { scroll: false });

  return (
    <SidePanel size="read" label="Person" onClose={close}>
      {!goalsLoaded && !goalsFailed ? (
        <DrawerFrame title="Person" onClose={close}>
          <RecordSkeleton label="Loading this person" />
        </DrawerFrame>
      ) : active?.journey === "meet_people" ? (
        <MeetPersonDrawer id={id} goalId={active.id} onClose={close} />
      ) : active?.journey === "founder" ? (
        <FounderPersonDrawer id={id} goalId={active.id} onClose={close} />
      ) : (
        <WorkPersonDrawer id={id} onClose={close} />
      )}
    </SidePanel>
  );
}
