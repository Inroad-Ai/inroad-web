import { notFound } from "next/navigation";

import { FEATURES } from "@/lib/features";
import { ProjectPage } from "@/components/composed/journeys/founder/ProjectPage";
import { ProjectRunPage } from "@/components/composed/journeys/projects/ProjectRunPage";

/** The founder's sample project keeps its own screen. Every other project is a plan-and-run project. */
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  if (!FEATURES.projects) notFound();
  const { id } = await params;
  return id === "p-1" ? <ProjectPage /> : <ProjectRunPage />;
}
