import { notFound, redirect } from "next/navigation";

import { isPipelineKey, pageHref } from "@/lib/ledger/routes";

export default async function PipelineIndex({ params }: { params: Promise<{ pipeline: string }> }) {
  const { pipeline } = await params;
  if (!isPipelineKey(pipeline)) notFound();
  redirect(pageHref(pipeline, "home"));
}
