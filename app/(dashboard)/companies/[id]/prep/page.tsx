import { PrepPage } from "@/components/composed/journeys/jobseeker/PrepPage";

export default async function CompanyPrepRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PrepPage id={id} />;
}
