import { Bone } from "../../ui/Bone";
import { Icon } from "../../ui/Icon";

export interface CheckLine {
  text: string;
  at: number;
  weak?: boolean;
}

/** Short findings that appear one by one. */
export function CheckLines({
  lines,
  at,
  halted,
}: {
  lines: CheckLine[];
  at: number;
  halted: boolean;
}) {
  return (
    <ul className="wr">
      {lines.map(({ text, at: from, weak }, index) =>
        at >= from ? (
          <li key={text} className={weak ? "am" : undefined}>
            <Icon name={weak ? "alert" : "check"} size={15} />
            <span>{text}</span>
          </li>
        ) : halted ? null : (
          <li key={text}>
            <Bone width={index === 1 ? "60%" : "72%"} />
          </li>
        ),
      )}
    </ul>
  );
}
