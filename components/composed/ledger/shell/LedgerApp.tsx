"use client";

import { Suspense, useEffect } from "react";
import type { ReactNode } from "react";

import type { PipelineKey } from "@/lib/ledger/types";
import { sessionStore } from "@/lib/ledger/session";
import { agreeOnSettings } from "@/lib/ledger/settings-shared";
import { settingsStores } from "@/lib/ledger/settings-store";
import { useStore } from "@/lib/ledger/use-store";

import { Overlays } from "../overlays/Overlays";

import { PhoneTabs } from "./PhoneTabs";
import { PipelineProvider } from "./PipelineContext";
import { SideMenu } from "./SideMenu";

/** The product after setup: menu on the left, page on the right, tabs at the bottom on a phone. */
export function LedgerApp({ pipeline, children }: { pipeline: PipelineKey; children: ReactNode }) {
  const small = useStore(sessionStore).menuSmall;
  const { bigText } = useStore(settingsStores.of(pipeline));
  useEffect(() => agreeOnSettings(pipeline), [pipeline]);
  return (
    <PipelineProvider pipeline={pipeline}>
      <div className={`ap ${small ? "nr" : ""} ${bigText ? "bigt" : ""}`}>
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
