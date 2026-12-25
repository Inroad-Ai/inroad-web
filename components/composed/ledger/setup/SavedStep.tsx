"use client";

import type { ReactNode } from "react";

import type { SetupStep } from "@/lib/ledger/routes";

import { useSaved } from "../shell/use-saved";

import type { SetupPageProps } from "./page-props";
import { SetupWaiting } from "./SetupWaiting";

interface SavedStepProps extends SetupPageProps {
  step: Exclude<SetupStep, "say">;
  children: ReactNode;
}

/** Holds a setup page back until the browser has read what the person saved. */
export function SavedStep({ children, ...page }: SavedStepProps) {
  return useSaved() ? children : <SetupWaiting {...page} />;
}
