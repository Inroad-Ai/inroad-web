import { INFO } from "./data";
import { PIPELINE_MENU, SHARED_MENU } from "./menu";
import { pageHref, setupHref } from "./routes";
import { PIPELINE_KEYS } from "./types";
import type { PageKey, PipelineKey } from "./types";

export interface ScreenLink {
  name: string;
  href: string;
}
export interface ScreenGroup {
  name: string;
  screens: ScreenLink[];
}

const START_STATES = ["bad", "google", "offline", "sent", "expired", "phone"];
const SAY_STATES = [
  "prior",
  "notme",
  "voice",
  "nomic",
  "resume",
  "badfile",
  "big",
  "badlink",
  "vague",
  "both",
  "other",
  "back",
  "backrun",
  "second",
  "welcome",
  "failed",
  "limit",
  "nosave",
  "offline",
];
const LIVE_STATES = [
  "early",
  "half",
  "done",
  "edit",
  "slow",
  "late",
  "blocked",
  "nosite",
  "none",
  "few",
  "src",
  "stopped",
  "failed",
  "offline",
];
const FIRST_STATES = ["edit", "voice2", "noname", "nomail", "nodraft", "sent", "later", "sendfail"];
const PAGE_STATES = ["empty", "load", "fail"];
const HOME_STATES = ["first", "run", ...PAGE_STATES];

const withStates = (name: string, base: string, states: string[]): ScreenLink[] => [
  { name, href: base },
  ...states.map((state) => ({
    name: `${name}, ${state}`,
    href: `${base}${base.includes("?") ? "&" : "?"}state=${state}`,
  })),
];

function pipelineScreens(pipeline: PipelineKey): ScreenLink[] {
  const page = (key: PageKey, name: string, states = PAGE_STATES) =>
    withStates(name, pageHref(pipeline, key), states);
  const menu = [
    ...SHARED_MENU.top.slice(1),
    ...PIPELINE_MENU[pipeline],
    ...SHARED_MENU.work,
    ...SHARED_MENU.decide,
  ];
  return [
    ...page("home", "Home", HOME_STATES),
    ...menu.flatMap((entry) => page(entry.page, entry.name)),
    ...page("reply", "Reply", []),
    ...(pipeline === "map" ? [] : page("prep", "Prepare", [])),
    ...page("done", "Finished", []),
    ...page("cmp", "Side by side", []),
    ...page("set", "Settings"),
  ];
}

const setupScreens = (pipeline: PipelineKey): ScreenLink[] => [
  ...withStates("Your goal", `${setupHref("say")}?pipeline=${pipeline}`, SAY_STATES),
  ...withStates("Live results", `${setupHref("live")}?pipeline=${pipeline}`, LIVE_STATES),
  ...withStates("First message", `${setupHref("first")}?pipeline=${pipeline}`, FIRST_STATES),
];

/** Every screen and every state, so a reviewer can open each one without clicking through. */
export function allScreens(): ScreenGroup[] {
  return [
    {
      name: "Before signing in",
      screens: [
        { name: "Landing page", href: "/preview" },
        ...withStates("Start free", setupHref("start"), START_STATES),
      ],
    },
    ...PIPELINE_KEYS.flatMap((key) => [
      { name: `${INFO[key].name}, setup`, screens: setupScreens(key) },
      { name: INFO[key].name, screens: pipelineScreens(key) },
    ]),
  ];
}
