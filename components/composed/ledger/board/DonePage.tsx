"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { pageHref } from "@/lib/ledger/routes";
import { useStore } from "@/lib/ledger/use-store";
import { DONE_TITLE } from "@/lib/ledger/work-done";
import { changeNotes, prepStores } from "@/lib/ledger/work-prep";

import { Page } from "../shell/Page";
import { usePipeline } from "../shell/PipelineContext";
import { PageEmpty } from "../states/PageEmpty";
import { PageFailed } from "../states/PageFailed";
import { PageLoading } from "../states/PageLoading";
import { usePageState } from "../states/PageStates";
import type { LedgerPageProps } from "../states/page-props";
import { Button } from "../ui/Button";
import { Section } from "../ui/Section";

import { DoneNext } from "./DoneNext";
import { DoneResult } from "./DoneResult";
import { DoneTop } from "./DoneTop";
import { NotesBox } from "./NotesBox";
import { TellTeam } from "./TellTeam";

const NOTES = "done";
const SAMPLE = "Hana loses one sensor in ten to the heat. Ask in spring about the data role";

export function DonePage({ state }: LedgerPageProps) {
  const { pipeline, data } = usePipeline();
  const router = useRouter();
  const { view, retry } = usePageState(state);
  const saved = useStore(prepStores.of(pipeline))[NOTES]?.notes ?? "";
  const [writing, setWriting] = useState(false);
  const { quote, side } = data.done;

  const action = {
    find: <TellTeam />,
    job: (
      <Button icon="split" onClick={() => router.push(pageHref(pipeline, "cmp"))}>
        Compare with other jobs
      </Button>
    ),
    meet: (
      <Button icon="edit" onClick={() => setWriting(true)}>
        {saved ? "Open my note" : "Add a note"}
      </Button>
    ),
    map: (
      <Button icon="link" onClick={() => router.push(pageHref(pipeline, "brief"))}>
        Share the brief
      </Button>
    ),
  }[pipeline];

  const body = () => {
    if (view === "load") return <PageLoading shape="done" />;
    if (view === "fail") return <PageFailed page="done" onRetry={retry} />;
    if (view === "empty") return <PageEmpty page="done" />;
    return (
      <>
        <DoneTop />
        <div className="hg2">
          <div>
            {writing ? (
              <NotesBox
                text={saved}
                sample={SAMPLE}
                focus
                onText={(text) => {
                  changeNotes(pipeline, NOTES, { notes: text });
                }}
                onClose={() => setWriting(false)}
              />
            ) : null}
            <DoneResult />
            <DoneNext />
          </div>
          <aside>
            <Section title="In their words">
              <p className="qte">“{quote.text}”</p>
              <small>{quote.from}</small>
            </Section>
            <Section title={side.title}>
              <ul className="ny2 pl0">
                {side.points.map((point) => (
                  <li key={point.title}>
                    <div>
                      <b>{point.title}</b>
                      <small>{point.detail}</small>
                    </div>
                  </li>
                ))}
              </ul>
            </Section>
            {saved && !writing ? (
              <Section title="Your note">
                <p>{saved}</p>
              </Section>
            ) : null}
          </aside>
        </div>
      </>
    );
  };
  return (
    <Page
      title={view === "empty" ? "Finished" : DONE_TITLE[pipeline]}
      icon="star"
      back="board"
      className={view === "empty" || view === "fail" ? undefined : "wr0"}
      actions={["load", "fail", "empty"].includes(view) ? null : action}
    >
      {body()}
    </Page>
  );
}
