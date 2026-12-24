"use client";

import { Suspense } from "react";
import type { ReactNode } from "react";

import type { PipelineKey } from "@/lib/ledger/types";
import { sessionStore } from "@/lib/ledger/session";
import { useStore } from "@/lib/ledger/use-store";

import { Overlays } from "../overlays/Overlays";

import { PhoneTabs } from "./PhoneTabs";
import { PipelineProvider } from "./PipelineContext";
import { SideMenu } from "./SideMenu";

/** The product after setup: menu on the left, page on the right, tabs at the bottom on a phone. */
export function LedgerApp({ pipeline, children }: { pipeline: PipelineKey; children: ReactNode }) {
  const small = useStore(sessionStore).menuSmall;
  return (
    <PipelineProvider pipeline={pipeline}>
      <div className={`ap ${small ? "nr" : ""}`}>
        <Suspense fallback={<nav className="nv" aria-label="Main" />}>
          <SideMenu />
        </Suspense>
        {children}
        <PhoneTabs />
      </div>
      <Overlays />
    </PipelineProvider>
  );
}
