"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";

import { Drawer } from "@/components/ui/Drawer";
import { Skeleton } from "@/components/ui/Skeleton";
import { useGoals } from "@/lib/workspace/goals";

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
    <Drawer open side="right" label="Person" onClose={close}>
      {!goalsLoaded && !goalsFailed ? (
        <div className="p-5" role="status" aria-label="Loading">
          <Skeleton className="h-64 rounded-card" />
        </div>
      ) : active?.journey === "meet_people" ? (
        <MeetPersonDrawer id={id} goalId={active.id} onClose={close} />
      ) : active?.journey === "founder" ? (
        <FounderPersonDrawer id={id} goalId={active.id} onClose={close} />
      ) : (
        <WorkPersonDrawer id={id} onClose={close} />
      )}
    </Drawer>
  );
}
