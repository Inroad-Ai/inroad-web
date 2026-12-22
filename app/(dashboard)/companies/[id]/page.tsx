import { CompanyPage } from "@/components/composed/journeys/company/CompanyPage";

export default async function CompanyReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CompanyPage id={id} />;
}
