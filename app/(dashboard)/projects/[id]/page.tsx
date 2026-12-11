import { ProjectPage } from "@/components/composed/journeys/founder/ProjectPage";
import { ProjectRunPage } from "@/components/composed/journeys/projects/ProjectRunPage";

/** The founder's sample project keeps its own screen. Every other project is a plan-and-run project. */
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return id === "p-1" ? <ProjectPage /> : <ProjectRunPage />;
}
