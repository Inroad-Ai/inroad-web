import { TailorPage } from "@/components/composed/journeys/jobseeker/TailorPage";

export default async function CompanyTailorRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <TailorPage id={id} />;
}
