"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { compareItems } from "@/lib/ledger/list-compare";
import { itemsWord } from "@/lib/ledger/list-facts";
import { pageHref } from "@/lib/ledger/routes";
import { openPanel } from "@/lib/ledger/ui-store";

import { Page } from "../shell/Page";
import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { PageEmpty } from "../states/PageEmpty";
import { PageFailed } from "../states/PageFailed";
import { PageLoading } from "../states/PageLoading";
import { usePageState } from "../states/PageStates";
import type { LedgerPageProps } from "../states/page-props";
import { AskMenu } from "../ui/AskMenu";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { Icon } from "../ui/Icon";
import { ItemMark } from "../ui/ItemMark";

import { CompareStep } from "./CompareStep";

const NUMBERS = ["No", "One", "Two", "Three", "Four"];

export function ComparePage({ state }: LedgerPageProps) {
  const { pipeline } = usePipeline();
  const { items } = useWork();
  const router = useRouter();
  const asked = useSearchParams().get("items") ?? "";
  const { view, retry } = usePageState(state);
  const found = compareItems(pipeline, items, asked);
  const winner = found?.items[found.comparison.winner];

  const body = () => {
    if (view === "load") return <PageLoading shape="cmp" />;
    if (view === "fail") return <PageFailed page="cmp" onRetry={retry} />;
    if (view === "empty" || !found || !winner) return <PageEmpty page="cmp" />;
    const { comparison, items: chosen } = found;
    const wide = `n${chosen.length}`;
    const cell = (place: number, best: number[]) =>
      `${place === comparison.winner ? "win1" : ""} ${best.includes(place) ? "bst" : ""}`.trim();
    return (
      <>
        <div className="hh">
          <div>
            <h2 className="big">{comparison.title}</h2>
            <p className="ld">
              {NUMBERS[chosen.length]} {itemsWord(pipeline, chosen.length)}. Six questions, six
              answers
            </p>
          </div>
        </div>
        <div className="cpt">
          <div className={`cph ${wide}`}>
            <span />
            {chosen.map((item, place) => (
              <button
                key={item.id}
                type="button"
                className={cell(place, [])}
                onClick={() => openPanel("item", String(item.index))}
              >
                <ItemMark name={item.name} size={40} />
                <b>{item.name}</b>
                <small>{pipeline === "job" ? item.role : item.sub}</small>
                {place === comparison.winner ? <Chip tone="bl">Start here</Chip> : null}
              </button>
            ))}
          </div>
          {comparison.rows.map((row) => (
            <div key={row.question} className={`cpr ${wide}`}>
              <b>{row.question}</b>
              {row.answers.map((answer, place) => (
                <p key={chosen[place]?.id ?? place} className={cell(place, row.best)}>
                  {row.best.includes(place) ? (
                    <>
                      <Icon name="check" size={15} />
                      <span className="sr-only">Best answer:</span>
                    </>
                  ) : null}
                  {answer}
                </p>
              ))}
            </div>
          ))}
        </div>
        <section className="vdt">
          <ItemMark name={winner.name} size={44} />
          <div>
            <b>{winner.name}</b>
            <p>{comparison.why}</p>
          </div>
          <span className="gx" />
          <AskMenu id="cmp" label="Ask why" about={comparison.title} />
          <CompareStep
            item={winner}
            label={comparison.button}
            message={comparison.message}
            icon={pipeline === "map" ? "chat" : "mail"}
          />
        </section>
      </>
    );
  };

  return (
    <Page
      title="Side by side"
      icon="split"
      tip="The same questions for each one, so you can choose"
      back="list"
      actions={
        <Button icon="ref" onClick={() => router.push(pageHref(pipeline, "list"))}>
          Compare other {itemsWord(pipeline, 2)}
        </Button>
      }
    >
      {body()}
    </Page>
  );
}
