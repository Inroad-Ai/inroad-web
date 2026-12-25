"use client";

import { useState } from "react";

import Link from "next/link";

import { MARKET_SIZES } from "@/lib/ledger/own-market";
import { pageHref } from "@/lib/ledger/routes";
import { comingLine, marketWith } from "@/lib/ledger/rules-market";
import { rulesStores } from "@/lib/ledger/rules-store";
import { settingsStores } from "@/lib/ledger/settings-store";
import { openPanel } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { CheckButton } from "../shell/CheckButton";
import { ExampleNote } from "../shell/ExampleNote";
import { useFirstDay } from "../shell/use-first-day";
import type { LedgerPageProps } from "../states/page-props";
import { Button } from "../ui/Button";

import { MarketMap } from "./MarketMap";
import { MarketSide } from "./MarketSide";
import { MarketTable } from "./MarketTable";
import { OwnPage } from "./OwnPage";
import { noteChecked } from "./note-checked";

/** The market as a picture: the parts your rules count, sized by what you want to compare. */
export function MarketMapPage({ state }: LedgerPageProps) {
  const { saved } = useStore(rulesStores.of("map"));
  const settings = useStore(settingsStores.of("map"));
  const { parts, coming } = marketWith(saved);
  const [chosen, setPicked] = useState("");
  const [by, setBy] = useState(0);
  const [asTable, setAsTable] = useState(false);
  const { own } = useFirstDay();
  const biggest = [...parts].sort((a, b) => b.companies - a.companies)[0];
  const part = parts.find((entry) => entry.name === chosen) ?? biggest;
  const picked = part?.name ?? "";
  return (
    <OwnPage
      page="mmap"
      title="Market map"
      icon="map"
      tip={MARKET_SIZES[by]?.tip ?? ""}
      state={state}
      className="ful mpp"
      actions={
        <>
          <CheckButton onDone={noteChecked} />
          <Button look="primary" icon="plus" onClick={() => openPanel("more")}>
            Map another part
          </Button>
        </>
      }
    >
      <ExampleNote title="This map is an example">
        This preview does not count that market yet. The parts, companies and numbers below are from
        health tech.
      </ExampleNote>
      <div className="lt">
        <p className="big2">
          {own ? "Example: health tech" : "Health tech grows where clinics pay"}
        </p>
        <span className="gx" />
        <span className="mu">Size by</span>
        <div className="vws" role="tablist" aria-label="Size by">
          {MARKET_SIZES.map((size, index) => (
            <button
              key={size.name}
              type="button"
              role="tab"
              aria-selected={by === index}
              onClick={() => setBy(index)}
            >
              {size.name}
            </button>
          ))}
        </div>
      </div>
      {coming.length || !parts.length ? (
        <p className="fn" role="status">
          {parts.length ? comingLine(coming, settings) : "Your rules leave out every part."}{" "}
          <Link className="lk" href={pageHref("map", "rules")}>
            How we choose
          </Link>
        </p>
      ) : null}
      <div className="mmg">
        <div>
          {asTable ? (
            <MarketTable parts={parts} picked={picked} onPick={setPicked} />
          ) : (
            <MarketMap parts={parts} by={by} picked={picked} onPick={setPicked} />
          )}
          <div className="lgd">
            {asTable ? null : (
              <>
                <span>Growth since September</span>
                {[
                  { grow: 0, name: "None" },
                  { grow: 1, name: "One more" },
                  { grow: 4, name: "Four" },
                  { grow: 5, name: "Five" },
                ].map((entry) => (
                  <span key={entry.grow}>
                    <i className={`gw-${entry.grow}`} />
                    {entry.name}
                  </span>
                ))}
              </>
            )}
            <Button
              small
              icon={asTable ? "map" : "list"}
              className="lgb"
              onClick={() => setAsTable(!asTable)}
            >
              {asTable ? "Show the map" : "Show as a table"}
            </Button>
          </div>
        </div>
        {part ? <MarketSide part={part} /> : null}
      </div>
    </OwnPage>
  );
}
