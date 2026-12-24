"use client";

import { INFO, STATES } from "@/lib/ledger/data";
import { WHERE_FACT } from "@/lib/ledger/setup-rows";
import { factValue } from "@/lib/ledger/setup-run";

import { Bone } from "../../ui/Bone";
import { Icon } from "../../ui/Icon";

import type { Live } from "./use-live";

const NARROW = [9, 6, 4, 2, 1];

/** The market in numbers: new companies by part, then what changed. */
export function MapCounts({ live: { run, at } }: { live: Live }) {
  const { parts = [], news = [] } = INFO.map;
  const narrow = factValue("map", run, WHERE_FACT.map) === STATES.map.fix.value;
  const rows = parts.map(({ name, count }, index) => ({
    name,
    count: narrow ? (NARROW[index] ?? count) : count,
  }));
  const most = Math.max(...rows.map((row) => row.count), 1);
  return (
    <section className="bxs">
      <h2>New companies this year, by part</h2>
      <p className="fn cnt">
        Companies that started in the last 12 months. We count only what we can link to.
      </p>
      <div
        className="br"
        role="img"
        aria-label={rows.map(({ name, count }) => `${name} ${count}`).join(", ")}
      >
        {rows.map(({ name, count }, index) => (
          <div key={name}>
            <span>{name}</span>
            {at >= 1.8 + index * 0.7 ? (
              <>
                <em className={index ? "" : "f"} style={{ width: `${(count / most) * 62}%` }} />
                <b>{count}</b>
              </>
            ) : (
              <Bone width="30%" />
            )}
          </div>
        ))}
      </div>
      {at >= 4.4 ? (
        <>
          <h2 className="nwh">What changed lately</h2>
          <ul className="wr nw">
            {news.map(({ text, source }, index) =>
              at >= 4.4 + index * 0.7 ? (
                <li key={text}>
                  <Icon name="link" size={15} />
                  <span>
                    {text}
                    <small>{source}</small>
                  </span>
                </li>
              ) : (
                <li key={text}>
                  <Bone width="50%" />
                </li>
              ),
            )}
          </ul>
        </>
      ) : null}
    </section>
  );
}
