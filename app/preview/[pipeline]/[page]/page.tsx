import { notFound } from "next/navigation";

import { PageSwitch } from "@/components/composed/ledger/PageSwitch";
import { isPageOf, isPipelineKey } from "@/lib/ledger/routes";

interface PipelinePageProps {
  params: Promise<{ pipeline: string; page: string }>;
  searchParams: Promise<{ state?: string | string[] }>;
}

export default async function PipelinePage({ params, searchParams }: PipelinePageProps) {
  const { pipeline, page } = await params;
  const { state } = await searchParams;
  if (!isPipelineKey(pipeline) || !isPageOf(pipeline, page)) notFound();
  return <PageSwitch key={page} page={page} state={typeof state === "string" ? state : ""} />;
}
