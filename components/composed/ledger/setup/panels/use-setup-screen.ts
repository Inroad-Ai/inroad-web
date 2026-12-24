"use client";

import { usePathname } from "next/navigation";

import { SETUP_STEPS } from "@/lib/ledger/routes";
import type { SetupStep } from "@/lib/ledger/routes";

import { usePipeline } from "../../shell/PipelineContext";
import { useSetupNav } from "../use-setup-nav";

/** The setup screen behind an open panel. */
export function useSetupScreen() {
  const path = usePathname();
  const { pipeline } = usePipeline();
  const step: SetupStep = SETUP_STEPS.find((name) => path.endsWith(`/${name}`)) ?? "say";
  const nav = useSetupNav(pipeline);
  return { pipeline, step, ...nav };
}
