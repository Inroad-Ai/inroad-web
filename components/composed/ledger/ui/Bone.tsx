import type { CSSProperties } from "react";

/** One grey bar that stands in for text while it loads. */
export function Bone({ className = "", ...style }: CSSProperties & { className?: string }) {
  return <i className={`sk ${className}`.trim()} style={style} />;
}

/** Rows of grey bars, shaped like a table. */
export function BoneRows({ rows, widths = [24, 34, 12, 18] }: { rows: number; widths?: number[] }) {
  return Array.from({ length: rows }, (_, row) => (
    <div key={row} className="ghr">
      <i className="sk c" />
      {widths.map((width, column) => (
        <Bone key={column} width={`${width - ((row * 7 + column * 5) % 9)}%`} />
      ))}
    </div>
  ));
}
