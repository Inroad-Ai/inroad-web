import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { LedgerApp } from "@/components/composed/ledger/shell/LedgerApp";
import { isPipelineKey } from "@/lib/ledger/routes";

export default async function PipelineLayout({
  params,
  children,
}: {
  params: Promise<{ pipeline: string }>;
  children: ReactNode;
}) {
  const { pipeline } = await params;
  if (!isPipelineKey(pipeline)) notFound();
  return <LedgerApp pipeline={pipeline}>{children}</LedgerApp>;
}
