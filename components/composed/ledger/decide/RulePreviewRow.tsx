import { lastName } from "@/lib/ledger/rules-preview";
import type { Ranked } from "@/lib/ledger/rules-preview";

import { Icon } from "../ui/Icon";
import { ItemMark } from "../ui/ItemMark";

interface RulePreviewRowProps {
  row: Ranked;
  place: number;
  /** Said in place of how far it moved, for example "Comes in". */
  word?: string;
}

export function RulePreviewRow({ row, place, word }: RulePreviewRowProps) {
  const { moved } = row;
  const tone = word === "Comes in" || (!word && moved > 0) ? "up" : word || moved < 0 ? "dw" : "";
  const role = row.name.includes(", ") ? row.name.split(", ")[0] : row.sub;
  return (
    <li className={tone}>
      <i>{place}</i>
      <ItemMark name={lastName(row.name)} size={28} />
      <div>
        <b>{lastName(row.name)}</b>
        {role ? <small>{role}</small> : null}
      </div>
      <span className="fbr">
        <em style={{ width: `${(row.score / 5) * 100}%` }} />
      </span>
      <small className={`mvx ${word ? "wd" : ""}`}>
        {word ??
          (moved === 0 ? (
            "Same"
          ) : (
            <>
              <Icon name={moved > 0 ? "up" : "dn"} size={13} />
              <span className="sr">{moved > 0 ? "Up" : "Down"}</span>
              {Math.abs(moved)}
            </>
          ))}
      </small>
    </li>
  );
}
