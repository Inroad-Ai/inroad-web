"use client";

import { INFO } from "@/lib/ledger/data";
import { isExample } from "@/lib/ledger/setup-facts";
import { mapParts } from "@/lib/ledger/setup-map";
import { HALTED } from "@/lib/ledger/setup-view";

import { Bone } from "../../ui/Bone";
import { Icon } from "../../ui/Icon";

import type { Live } from "./use-live";

/** The market in numbers: new companies by part, then what changed. */
export function MapCounts({ live: { run, at, kind } }: { live: Live }) {
  const { news = [] } = INFO.map;
  const example = isExample("map", run);
  const halted = HALTED.includes(kind);
  const rows = mapParts(run);
  const most = Math.max(...rows.map((row) => row.count), 1);
  return (
    <section className="bxs">
      <h2>New companies this year, by part</h2>
      <p className="fn cnt">
        {example
          ? "Companies that started in the last 12 months. We count only what we can link to."
          : "Example numbers for health tech, to show what your map will look like."}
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
            ) : halted ? (
              <small className="mu">Not counted yet</small>
            ) : (
              <Bone width="30%" />
            )}
          </div>
        ))}
      </div>
      {at >= 4.4 ? (
        <>
          <h2 className="nwh">
            {example ? "What changed lately" : "What changed lately, an example"}
          </h2>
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
              ) : halted ? null : (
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
