import { notFound } from "next/navigation";

import { FEATURES } from "@/lib/features";
import { ProjectsPage } from "@/components/composed/journeys/projects/ProjectsPage";

export default function Page() {
  if (!FEATURES.projects) notFound();
  return <ProjectsPage />;
}
