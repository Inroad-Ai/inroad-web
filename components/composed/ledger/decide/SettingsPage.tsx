"use client";

import { useEffect, useRef } from "react";

import { useRouter, useSearchParams } from "next/navigation";

import { pageHref } from "@/lib/ledger/routes";
import { planDelete } from "@/lib/ledger/settings-account";
import { showToast } from "@/lib/ledger/ui-store";

import { Page } from "../shell/Page";
import { usePipeline } from "../shell/PipelineContext";
import { PageEmpty, PageFailed, PageLoading, usePageState } from "../states/PageStates";
import type { LedgerPageProps } from "../states/page-props";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Notice } from "../ui/Notice";

import { SetAside } from "./SetAside";
import { SetData } from "./SetData";
import { SetHours } from "./SetHours";
import { SetPeople } from "./SetPeople";
import { SetPlan } from "./SetPlan";
import { SetSending } from "./SetSending";
import { SetYou } from "./SetYou";
import { useSettings } from "./use-settings";

const PARTS = [
  { name: "You", icon: "user", Part: SetYou },
  { name: "When we work", icon: "clock", Part: SetHours },
  { name: "Sending", icon: "send", Part: SetSending },
  { name: "Your data", icon: "shield", Part: SetData },
  { name: "Plan and bills", icon: "card", Part: SetPlan },
  { name: "People", icon: "ppl", Part: SetPeople },
];

export function SettingsPage({ state }: LedgerPageProps) {
  const router = useRouter();
  const { pipeline } = usePipeline();
  const { settings } = useSettings();
  const { view, retry, leave } = usePageState(state);
  const asked = Number(useSearchParams().get("part"));
  const part = PARTS[asked] ? asked : 0;
  const Part = PARTS[part]?.Part ?? SetYou;
  const tabs = useRef<HTMLElement>(null);
  useEffect(() => {
    const now = tabs.current?.querySelector("[aria-current]");
    now?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [part, view]);
  return (
    <Page title="Settings" icon="gear">
      {view === "load" ? <PageLoading shape="set" /> : null}
      {view === "fail" ? <PageFailed page="set" onRetry={retry} /> : null}
      {view === "empty" ? <PageEmpty page="set" onStart={leave} /> : null}
      {view === "ready" ? (
        <>
          {settings.deleteOn ? (
            <Notice
              tone="rd"
              icon="alert"
              title={`Your account will be deleted on ${settings.deleteOn}`}
              actions={
                <Button
                  small
                  onClick={() =>
                    showToast("Stopped. Your account stays", planDelete(pipeline, false))
                  }
                >
                  Stop it, keep my account
                </Button>
              }
            >
              Until then everything is here and works. Nothing is deleted yet.
            </Notice>
          ) : null}
          <div className="stg">
            <nav aria-label="Settings" ref={tabs}>
              {PARTS.map((entry, index) => (
                <button
                  key={entry.name}
                  type="button"
                  className={index === part ? "on" : ""}
                  aria-current={index === part ? "page" : undefined}
                  onClick={() =>
                    router.push(`${pageHref(pipeline, "set")}?part=${index}`, { scroll: false })
                  }
                >
                  <Icon name={entry.icon} size={16} />
                  {entry.name}
                </button>
              ))}
            </nav>
            <div>
              <Part />
            </div>
            <aside>
              <SetAside part={part} />
            </aside>
          </div>
        </>
      ) : null}
    </Page>
  );
}
