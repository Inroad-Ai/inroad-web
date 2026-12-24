import { nobodyFound } from "@/lib/ledger/draft-plain";
import type { Item } from "@/lib/ledger/types";

import { Chip } from "../ui/Chip";
import { Face } from "../ui/Face";
import { ItemMark } from "../ui/ItemMark";

import { CheckMarks } from "./CheckMarks";
import { StagePicker } from "./StagePicker";
import { WatchSwitch } from "./WatchSwitch";
import { fitTone } from "./tones";

const SOON = 7;

function Name({ item, small }: { item: Item; small?: string }) {
  return (
    <span className="f1">
      <ItemMark name={item.name} size={small ? 28 : 24} />
      <span>
        <b>{item.role ?? item.name}</b>
        {small ? <small>{small}</small> : null}
      </span>
    </span>
  );
}

function Skills({ skills = "0/0" }: { skills?: string }) {
  const [shown = 0, asked = 0] = skills.split("/").map(Number);
  return (
    <span className="sg3">
      {Array.from({ length: asked }, (_, at) => (
        <i key={at} className={at < shown ? "on" : undefined} />
      ))}
      <small>
        {shown} of {asked}
      </small>
    </span>
  );
}

function Closes({ days = 0 }: { days?: number }) {
  return (
    <span className={days < SOON ? "cd0 am" : "cd0"}>
      <i style={{ width: `${Math.min(100, days * 3.6)}%` }} />
      <b>{days === 1 ? "1 day" : `${days} days`}</b>
    </span>
  );
}

function Person({ item, faces }: { item: Item; faces: boolean }) {
  if (nobodyFound(item))
    return <span className="mu">{item.role ? "Not listed" : "Nobody found yet"}</span>;
  if (!faces) return item.person;
  return (
    <span className="f1">
      <Face name={item.person ?? ""} size={20} />
      <span>{item.person}</span>
    </span>
  );
}

/** What one column shows for one item. */
export function ListCell({ column, item }: { column: string; item: Item }) {
  switch (column) {
    case "name":
      return <Name item={item} small={item.role ? item.name : item.way ? item.sub : undefined} />;
    case "why":
      return item.why;
    case "fit":
      return <Chip tone={fitTone(item.fit)}>{item.fit}</Chip>;
    case "checks":
      return <CheckMarks item={item} />;
    case "person":
      return <Person item={item} faces={!item.role} />;
    case "stage":
      return <StagePicker item={item} />;
    case "skills":
      return <Skills skills={item.skills} />;
    case "missing":
      return (
        <Chip tone={item.missing === "Nothing" ? "gr" : "am"}>{item.missing ?? "Nothing"}</Chip>
      );
    case "closes":
      return <Closes days={item.daysLeft} />;
    case "sure":
      return item.sure === "Says so" ? <Chip>{item.sure}</Chip> : item.sure;
    case "way":
      return item.way;
    case "part":
      return item.sub;
    case "started":
      return item.started;
    case "people":
      return item.people;
    case "change":
      return item.change;
    case "watch":
      return <WatchSwitch item={item} />;
    default:
      return item.newest;
  }
}
