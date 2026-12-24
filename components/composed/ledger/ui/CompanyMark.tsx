import type { ReactNode } from "react";

const SHAPES: ReactNode[] = [
  <path key="0" d="M4 17 12 5l8 12z" />,
  <path key="1" d="M5 5h6v14H5zM14 5h5v6h-5z" />,
  <g key="2">
    <circle cx="9" cy="12" r="5" />
    <circle cx="16" cy="12" r="5" opacity=".6" />
  </g>,
  <path key="3" d="M4 9h12l4 3-4 3H4z" />,
  <path key="4" d="M12 4 20 12l-8 8-8-8z" />,
  <path key="5" d="M5 6h14v4H5zM5 13h9v5H5z" />,
  <path key="6" d="M12 4a8 8 0 1 0 8 8h-8z" />,
  <circle key="7" cx="12" cy="12" r="7" />,
];

/** A made-up logo for a made-up company, chosen by its place in the list. */
export function CompanyMark({ index, size = 22 }: { index: number; size?: number }) {
  const shape = index % SHAPES.length;
  return (
    <span className={`lg lg-${shape}`} style={{ width: size, height: size }}>
      <svg
        width={size * 0.7}
        height={size * 0.7}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        {SHAPES[shape]}
      </svg>
    </span>
  );
}
