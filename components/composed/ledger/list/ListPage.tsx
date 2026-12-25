"use client";

import { useCallback, useState } from "react";

import { useSearchParams } from "next/navigation";

import { shownColumns, toCsv } from "@/lib/ledger/list-columns";
import { LIST_TIPS } from "@/lib/ledger/list-facts";
import { listRows } from "@/lib/ledger/list-rows";
import { finishSearch, forgetNothing, listSearch, stopSearch } from "@/lib/ledger/list-search";
import { listViews } from "@/lib/ledger/list-view";
import { PIPELINE_MENU } from "@/lib/ledger/menu";
import { downloadText } from "@/lib/ledger/own-files";
import { byRules } from "@/lib/ledger/rules-order";
import { rulesStores } from "@/lib/ledger/rules-store";
import type { PipelineKey } from "@/lib/ledger/types";
import { openPanel, showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";
import { finishCheck } from "@/lib/ledger/work-new";

import { CheckButton } from "../shell/CheckButton";
import { Page } from "../shell/Page";
import { usePipeline } from "../shell/PipelineContext";
import { useRunText } from "../shell/use-run-text";
import { useShownTime } from "../shell/use-shown-time";
import { useWork } from "../shell/use-work";
import { usePageState } from "../states/PageStates";
import type { LedgerPageProps } from "../states/page-props";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Notice } from "../ui/Notice";

import { ListEmpty } from "./ListEmpty";
import { ListFooter } from "./ListFooter";
import { ListLoading } from "./ListLoading";
import { ListNothing } from "./ListNothing";
import { ListTable } from "./ListTable";
import { ListTools } from "./ListTools";
import { PickedBar } from "./PickedBar";

const FAILED: Record<PipelineKey, string> = {
  find: "Two websites did not open",
  job: "One job board did not answer",
  meet: "One podcast site did not answer",
  map: "The company register is closed until 10:00",
};
/** The rows that are picked in the "sel" view of this page. */
const SAMPLE_PICK = [4, 5, 10];

export function ListPage({ state }: LedgerPageProps) {
  const { pipeline, info, data } = usePipeline();
  const { items } = useWork();
  const runText = useRunText();
  const shown = useShownTime();
  const query = useSearchParams();
  const { view, retry, leave } = usePageState(state);
  const list = useStore(listViews.of(pipeline));
  const search = useStore(listSearch);
  const { saved } = useStore(rulesStores.of(pipeline));
  const asked = query.get("find") ?? "";
  const [word, setWord] = useState(asked);
  const [followed, setFollowed] = useState(asked);
  if (asked !== followed) {
    setFollowed(asked);
    if (asked || word === followed) setWord(asked);
  }
  const [picked, setPicked] = useState<number[]>(state === "sel" ? SAMPLE_PICK : []);

  const columns = shownColumns(pipeline, list.columns);
  const best = byRules(pipeline, items, saved);
  const rows = listRows(pipeline, items, { ...list, word, best });
  const chosen = items.filter((item) => picked.includes(item.index));
  const searching = search.running?.pipeline === pipeline;
  const loading = searching || view === "load";
  const empty = !loading && (view === "empty" || !items.length);

  const onDone = useCallback(() => {
    const found = finishSearch();
    if (found) showToast(`Added ${found.names.join(", ")}`, found.undo);
  }, []);
  const download = () => {
    downloadText(`${info.unit.replace(/ /g, "-")}.csv`, toCsv(columns, rows));
    showToast(`Saved ${rows.length} rows to your downloads`);
  };

  const bar = chosen.length ? <PickedBar picked={chosen} onDone={() => setPicked([])} /> : null;

  return (
    <Page
      title={data.pageNames.list}
      icon={PIPELINE_MENU[pipeline].find((entry) => entry.page === "list")?.icon ?? "build"}
      tip={LIST_TIPS[pipeline]}
      className="ful"
      actions={
        <>
          {empty ? null : (
            <button
              type="button"
              className="b ic"
              aria-label={data.verbs.download}
              data-tip={data.verbs.download}
              onClick={download}
            >
              <Icon name="dl" size={16} />
            </button>
          )}
          <CheckButton onDone={finishCheck} />
          {empty ? null : (
            <Button look="primary" icon="search" onClick={() => openPanel("more")}>
              {data.verbs.more}
            </Button>
          )}
        </>
      }
    >
      {empty ? (
        <ListEmpty onStart={leave} />
      ) : (
        <>
          <ListTools word={word} onWord={setWord} />
          {view === "fail" && !searching ? (
            <Notice
              tone="am"
              icon="alert"
              title={FAILED[pipeline]}
              actions={
                <Button small icon="ref" onClick={retry}>
                  Try again now
                </Button>
              }
            >
              We show what we have and try again at 09:00. You do not need to do anything.
            </Notice>
          ) : null}
          {search.nothing === pipeline ? (
            <Notice
              tone="bl"
              icon="search"
              title="Nothing new fits that yet"
              actions={
                <>
                  <Button small icon="edit" onClick={() => openPanel("more")}>
                    Change what you asked for
                  </Button>
                  <Button small look="quiet" onClick={forgetNothing}>
                    Close
                  </Button>
                </>
              }
            >
              {runText("We look again tomorrow at 08:00.")}
            </Notice>
          ) : null}
          {loading ? (
            <ListLoading
              key={searching ? "search" : "wait"}
              columns={columns}
              rows={rows}
              counting={searching}
              onDone={onDone}
              onStop={searching ? stopSearch : leave}
            />
          ) : rows.length ? (
            <>
              <ListTable columns={columns} rows={rows} picked={picked} onPick={setPicked} />
              {bar}
              <ListFooter
                pipeline={pipeline}
                rows={rows}
                total={items.length}
                updated={runText(shown(data.verbs.updated))}
              />
            </>
          ) : (
            <>
              <ListNothing word={word} onWord={setWord} />
              {bar}
            </>
          )}
        </>
      )}
    </Page>
  );
}
