"use client";

import { useState } from "react";

import { MARKET, MARKET_SIZES } from "@/lib/ledger/own-market";
import { openPanel } from "@/lib/ledger/ui-store";

import { CheckButton } from "../shell/CheckButton";
import type { LedgerPageProps } from "../states/page-props";
import { Button } from "../ui/Button";

import { MarketMap } from "./MarketMap";
import { MarketSide } from "./MarketSide";
import { MarketTable } from "./MarketTable";
import { OwnPage } from "./OwnPage";
import { noteChecked } from "./note-checked";

/** The market as a picture: five parts, sized by what you want to compare. */
export function MarketMapPage({ state }: LedgerPageProps) {
  const [picked, setPicked] = useState(MARKET[0]?.name ?? "");
  const [by, setBy] = useState(0);
  const [asTable, setAsTable] = useState(false);
  const part = MARKET.find((entry) => entry.name === picked);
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
      <div className="lt">
        <p className="big2">Health tech grows where clinics pay</p>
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
      <div className="mmg">
        <div>
          {asTable ? (
            <MarketTable picked={picked} onPick={setPicked} />
          ) : (
            <MarketMap by={by} picked={picked} onPick={setPicked} />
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
