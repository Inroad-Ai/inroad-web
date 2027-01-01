const circle = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;

/** The landing page's own line icons: a 24 unit grid, one stroke width, square ends and corners. */
const PATHS: Record<string, string> = {
  arrow: "M4 12h15M13 6l6 6-6 6",
  chev: "M9 5l7 7-7 7",
  check: "M4.5 12.5l5 5L19.5 7",
  x: "M6 6l12 12M18 6L6 18",
  plus: "M12 5v14M5 12h14",
  menu: "M4 8h16M4 16h16",
  building: "M5 20V4h9v16M14 9h5v11M3 20h18M8.5 8h2M8.5 12h2M8.5 16h2",
  briefcase: "M3.5 8h17v11h-17zM9 8V5h6v3M3.5 13h17",
  users: `${circle(9, 8, 3)}M3 20v-1.5a6 6 0 0 1 12 0V20M16 5.2a3 3 0 0 1 0 5.6M17.5 14.2a6 6 0 0 1 3.5 5.3v.5`,
  user: `${circle(12, 8, 3.5)}M5 20v-1a7 7 0 0 1 14 0v1`,
  compass: `${circle(12, 12, 8.5)}M15.5 8.5l-2 5-5 2 2-5z`,
  home: "M4 11l8-7 8 7M6 9.5V20h12V9.5",
  mail: "M3.5 6h17v12h-17zM3.5 7l8.5 6 8.5-6",
  send: "M20 4L3.5 10.5l7 2.5 2.5 7zM10.5 13L20 4",
  kanban: "M4 5h4v14H4zM10 5h4v9h-4zM16 5h4v11h-4z",
  plug: "M9 3v5M15 3v5M6.5 8h11v3.5a5.5 5.5 0 0 1-11 0zM12 17v4",
  link: "M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1",
  cal: "M4 6h16v14H4zM4 10h16M8 3.5V7M16 3.5V7",
  shield: "M12 3.5l7.5 2.5v5.5c0 4.5-3 7.5-7.5 9-4.5-1.5-7.5-4.5-7.5-9V6z",
  clock: `${circle(12, 12, 8.5)}M12 7.5V12l3 2`,
  bell: "M6 17v-6a6 6 0 0 1 12 0v6M4 17h16M10 20.5h4",
  key: `${circle(8, 15.5, 3.5)}M10.6 13L20 3.6M16.5 7l2.5 2.5`,
  lock: "M5.5 11h13v9.5h-13zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11",
  trash: "M4 7h16M9.5 7V4h5v3M6.5 7l1 13.5h9l1-13.5",
  code: "M8.5 7.5L4 12l4.5 4.5M15.5 7.5L20 12l-4.5 4.5M13.5 5l-3 14",
  score: "M5 20v-9M10 20V4M15 20v-6M20 20V9",
  ask: "M4 5h16v11h-9l-4.5 4v-4H4z",
  file: "M6 3.5h8l4 4v13H6zM14 3.5v4h4M9 12h6M9 16h6",
  search: `${circle(10.5, 10.5, 6)}M15 15l5.5 5.5`,
  pen: "M4 20l1-4L16.5 4.5l3 3L8 19zM14.5 6.5l3 3",
};

const SIZE = { xs: "h-3.5 w-3.5", sm: "h-4 w-4", md: "h-5 w-5", lg: "h-6 w-6" } as const;

export function LandingIcon({
  n,
  size = "sm",
  className = "",
}: {
  n: string;
  size?: keyof typeof SIZE;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="square"
      strokeLinejoin="miter"
      className={`shrink-0 ${SIZE[size]} ${className}`}
    >
      <path d={PATHS[n] ?? PATHS.arrow} />
    </svg>
  );
}
