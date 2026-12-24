import type { ReactNode } from "react";

export const ICON_PATHS = {
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </>
  ),
  x: (
    <>
      <path d="M18 6 6 18M6 6l12 12" />
    </>
  ),
  check: (
    <>
      <path d="M20 6 9 17l-5-5" />
    </>
  ),
  down: (
    <>
      <path d="m6 9 6 6 6-6" />
    </>
  ),
  right: (
    <>
      <path d="m9 18 6-6-6-6" />
    </>
  ),
  more: (
    <>
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
      <circle cx="5" cy="12" r="1" />
    </>
  ),
  save: (
    <>
      <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </>
  ),
  send: (
    <>
      <path d="m22 2-7 20-4-9-9-4z" />
      <path d="M22 2 11 13" />
    </>
  ),
  mic: (
    <>
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3" />
    </>
  ),
  micoff: (
    <>
      <path d="m2 2 20 20M18.9 13.2A7 7 0 0 0 19 12v-2M5 10v2a7 7 0 0 0 12 5M15 9.3V5a3 3 0 0 0-5.7-1.3M9 9v3a3 3 0 0 0 5.1 2.1M12 19v3" />
    </>
  ),
  stop: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="1" />
    </>
  ),
  pause: (
    <>
      <path d="M7 5v14M17 5v14" />
    </>
  ),
  play: (
    <>
      <path d="m6 4 14 8-14 8z" />
    </>
  ),
  redo: (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </>
  ),
  dl: (
    <>
      <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
    </>
  ),
  ext: (
    <>
      <path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </>
  ),
  bell: (
    <>
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a2 2 0 0 0 3.4 0" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  alert: (
    <>
      <path d="m12 3 10 18H2z" />
      <path d="M12 10v4M12 17.5v.01" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  edit: (
    <>
      <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
    </>
  ),
  trash: (
    <>
      <path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15" />
    </>
  ),
  box: (
    <>
      <path d="M3 4h18v4H3zM5 8v12h14V8M10 12h4" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14M5 12h14" />
    </>
  ),
  minus: (
    <>
      <path d="M5 12h14" />
    </>
  ),
  grid: (
    <>
      <path d="M3 3h18v18H3zM3 9h18M3 15h18M9 3v18" />
    </>
  ),
  home: (
    <>
      <path d="m3 11 9-8 9 8v10H3z" />
    </>
  ),
  build: (
    <>
      <path d="M5 21V4h9v17M14 9h5v12M3 21h18M8 8h3M8 12h3M8 16h3" />
    </>
  ),
  bars: (
    <>
      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
    </>
  ),
  cols: (
    <>
      <path d="M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v13h-4z" />
    </>
  ),
  chat: (
    <>
      <path d="M21 12a8 8 0 0 1-11.5 7.2L4 21l1.8-5A8 8 0 1 1 21 12z" />
    </>
  ),
  ppl: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.5a6.5 6.5 0 0 1 3.5 5.5" />
    </>
  ),
  case: (
    <>
      <path d="M3 7h18v13H3zM8 7V4h8v3M3 12h18" />
    </>
  ),
  gear: (
    <>
      <path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4" />
      <circle cx="16" cy="6" r="2" />
      <circle cx="8" cy="12" r="2" />
      <circle cx="14" cy="18" r="2" />
    </>
  ),
  undo: (
    <>
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10a6 6 0 0 1 0 12h-3" />
    </>
  ),
  q: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 16.5v.01" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="2.8" />
    </>
  ),
  panel: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M9 4v16" />
    </>
  ),
  bolt: (
    <>
      <path d="M13 2 4 14h7l-1 8 9-12h-7z" />
    </>
  ),
  task: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="4" />
      <path d="m8.5 12 2.5 2.5 4.5-5" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
    </>
  ),
  hash: (
    <>
      <path d="M5 9h14M5 15h14M10 4 8 20M16 4l-2 16" />
    </>
  ),
  fit: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="4" />
      <path d="M12 1v4M12 19v4M1 12h4M19 12h4" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 7.5v.01" />
    </>
  ),
  star: (
    <>
      <path d="m12 3 2.8 5.8 6.2.9-4.5 4.4 1 6.3-5.5-3-5.5 3 1-6.3L3 9.7l6.2-.9z" />
    </>
  ),
  filter: (
    <>
      <path d="M3 6h18M6 12h12M10 18h4" />
    </>
  ),
  sort: (
    <>
      <path d="M7 4v16M3 16l4 4 4-4M13 6h8M13 11h6M13 16h4" />
    </>
  ),
  ref: (
    <>
      <path d="M20 11A8 8 0 0 0 5.6 6.4L3 9M3 4v5h5M4 13a8 8 0 0 0 14.4 4.6L21 15M21 20v-5h-5" />
    </>
  ),
  cal: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  flow: (
    <>
      <rect x="3" y="3" width="7" height="6" rx="2" />
      <rect x="14" y="15" width="7" height="6" rx="2" />
      <path d="M6.5 9v5a4 4 0 0 0 4 4H14" />
    </>
  ),
  eyeoff: (
    <>
      <path d="m3 3 18 18M10.6 6.1A9 9 0 0 1 21 12a13 13 0 0 1-2 2.700M6.500 7.500A13 13 0 0 0 3 12c2 4 5.500 6 9 6a9 9 0 0 0 4-1" />
    </>
  ),
  up: (
    <>
      <path d="M12 20V4M6 10l6-6 6 6" />
    </>
  ),
  dn: (
    <>
      <path d="M12 4v16M6 14l6 6 6-6" />
    </>
  ),
  copy: (
    <>
      <rect x="8" y="8" width="13" height="13" rx="3" />
      <path d="M16 8V6a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v7a3 3 0 0 0 3 3h2" />
    </>
  ),
  map: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.500 8.500-2 5-5 2 2-5z" />
    </>
  ),
  kbd: (
    <>
      <rect x="2" y="6" width="20" height="12" rx="3" />
      <path d="M6 10v.01M10 10v.01M14 10v.01M18 10v.01M8 14h8" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  link: (
    <>
      <path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1" />
    </>
  ),
  expand: (
    <>
      <path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" />
    </>
  ),
  dots: (
    <>
      <circle cx="12" cy="5" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="12" cy="19" r="1" />
    </>
  ),
  list: (
    <>
      <path d="M8 6h13M8 12h13M8 18h13M3 6v.01M3 12v.01M3 18v.01" />
    </>
  ),
  paint: (
    <>
      <path d="M12 3a9 9 0 1 0 0 18c2 0 2-1.500 1.500-2.500-.7-1.500.5-2.500 2-2.500H18a3 3 0 0 0 3-3c0-5.500-4-10-9-10z" />
      <path d="M7.500 11v.01M11 7.500v.01M15.500 8.500v.01" />
    </>
  ),
  brain: (
    <>
      <path d="M12 5v14M12 5a3 3 0 0 0-6 .5A3.500 3.500 0 0 0 4 12a3.500 3.500 0 0 0 3 5.500A3 3 0 0 0 12 19M12 5a3 3 0 0 1 6 .5A3.500 3.500 0 0 1 20 12a3.500 3.500 0 0 1-3 5.500A3 3 0 0 1 12 19" />
    </>
  ),
  split: (
    <>
      <path d="M4 12h6M10 12l5-6h5M10 12l5 6h5" />
    </>
  ),
  dup: (
    <>
      <path d="M12 3v18M3 12h18" />
    </>
  ),
  google: (
    <>
      <path
        d="M20.500 12.200c0-.6-.1-1.200-.2-1.700H12v3.300h4.800a4 4 0 0 1-1.800 2.700v2.200h2.900c1.700-1.500 2.600-3.800 2.600-6.500z"
        fill="currentColor"
        stroke="none"
      />
      <path d="M19 7.500A8.500 8.500 0 1 0 17.900 18.700" />
    </>
  ),
  file: (
    <>
      <path d="M6 3h8l5 5v13H6zM14 3v5h5" />
    </>
  ),
  wifi: (
    <>
      <path d="m3 3 18 18M8.500 16.500a5 5 0 0 1 7 0M5 13a10 10 0 0 1 4-2.400M19 13a10 10 0 0 0-3-2M2 9a15 15 0 0 1 4-2.600M22 9a15 15 0 0 0-10-3.900M12 20v.01" />
    </>
  ),
  cloud: (
    <>
      <path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9.500a4.300 4.300 0 0 1-.5 8.500z" />
    </>
  ),
  tag: (
    <>
      <path d="M3 12V4h8l10 10-8 8z" />
      <path d="M7.500 8.500v.01" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.500" />
    </>
  ),
  hand: (
    <>
      <path d="m4 12 5 5L20 6" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6z" />
    </>
  ),
  cal2: (
    <>
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M4 10h16M9 3v4M15 3v4" />
    </>
  ),
  quote: (
    <>
      <path d="M9 7H5v5h4v1a3 3 0 0 1-3 3M19 7h-4v5h4v1a3 3 0 0 1-3 3" />
    </>
  ),
  card: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2.500" />
      <path d="M3 10h18" />
    </>
  ),
  phone: (
    <>
      <rect x="7" y="3" width="10" height="18" rx="2.500" />
      <path d="M11 18h2" />
    </>
  ),
} satisfies Record<string, ReactNode>;
