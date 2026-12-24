"use client";

import type { Answer, ChatAction } from "@/lib/ledger/chat-types";

import { useWork } from "../shell/use-work";
import { Icon } from "../ui/Icon";
import { ItemMark } from "../ui/ItemMark";

interface AnswerPartsProps {
  answer: Answer;
  onAction: (action: ChatAction) => void;
}

/** The chart, the table and the list of one answer, side by side when there are two. */
export function AnswerParts({ answer, onAction }: AnswerPartsProps) {
  const { items, messages } = useWork();
  const { chart, list, table } = answer;
  const known = new Set([
    ...items.flatMap((item) => [item.name, item.person ?? ""]),
    ...messages.flatMap((message) => [message.about, message.draft.to]),
  ]);
  const parts = [chart, table, list?.rows.length].filter(Boolean).length;
  if (!parts) return null;
  return (
    <div className={parts === 1 ? "an2 one" : "an2"}>
      {chart ? (
        <section className="bxs">
          <h2>{chart.title}</h2>
          <ul className="skb sm pl0">
            {chart.bars.map((bar, index) => (
              <li key={bar.name} title={`${bar.name}: ${bar.value} of ${bar.total}`}>
                <span>{bar.name}</span>
                <i aria-hidden>
                  <em
                    className={index ? "lt" : ""}
                    style={{ width: `${(bar.value / Math.max(bar.total, 1)) * 100}%` }}
                  />
                </i>
                <b>{bar.value}</b>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {table ? (
        <section className="bxs atb">
          <h2>{table.title}</h2>
          <div className="atw">
            <table>
              <thead>
                <tr>
                  {table.head.map((name, index) => (
                    <th key={index} scope="col">
                      {name || <span className="sr">What</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row, index) => (
                  <tr key={index}>
                    {row.map((cell, column) => (
                      <td key={column}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
      {list?.rows.length ? (
        <section className="bxs">
          <h2>{list.title}</h2>
          <ul className="ny2 pl0">
            {list.rows.map((row) => {
              const { action } = row;
              return (
                <li key={row.name}>
                  {row.icon ? (
                    <i className="ico">
                      <Icon name={row.icon} size={16} />
                    </i>
                  ) : known.has(row.face ?? row.name) ? (
                    <ItemMark name={row.face ?? row.name} size={28} />
                  ) : null}
                  <div>
                    {action ? (
                      <button type="button" className="lnk" onClick={() => onAction(action)}>
                        <b>{row.name}</b>
                      </button>
                    ) : (
                      <b>{row.name}</b>
                    )}
                    <small>{row.why}</small>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
