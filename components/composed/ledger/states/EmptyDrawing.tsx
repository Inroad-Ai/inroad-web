import type { PageKey } from "@/lib/ledger/types";

import { Bone, BoneRows } from "../ui/Bone";

const BARS = [34, 58, 46, 82, 70, 100];
const DOTS = [
  [70, 50],
  [350, 46],
  [60, 200],
  [356, 206],
  [210, 28],
  [214, 236],
] as const;

/** A quiet picture of the page once it has something in it. */
export function EmptyDrawing({ page }: { page: PageKey }) {
  switch (page) {
    case "board":
      return (
        <div className="gb mi">
          {[3, 2, 1].map((count) => (
            <div key={count}>
              <Bone width="50%" />
              {Array.from({ length: count }, (_, card) => (
                <u key={card} />
              ))}
            </div>
          ))}
        </div>
      );
    case "mmap":
      return (
        <div className="gb gm mi">
          <u />
          <u />
          <u />
          <u />
        </div>
      );
    case "reports":
      return (
        <>
          <div className="gba">
            {BARS.map((height) => (
              <i key={height} style={{ height: `${height}%` }} />
            ))}
          </div>
          <BoneRows rows={3} />
        </>
      );
    case "reply":
      return (
        <div className="gch">
          <Bone width="62%" />
          <Bone width="54%" className="me" />
          <Bone width="70%" />
          <Bone width="40%" className="me" />
        </div>
      );
    case "links":
      return (
        <svg viewBox="0 0 420 260" className="gnt0">
          {DOTS.map(([x, y]) => (
            <g key={`${x}-${y}`}>
              <path d={`M210 130L${x} ${y}`} />
              <circle cx={x} cy={y} r="17" />
            </g>
          ))}
          <circle cx="210" cy="130" r="27" className="m" />
        </svg>
      );
    default:
      return <BoneRows rows={6} />;
  }
}
