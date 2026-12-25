import { isNewAccount } from "./account";
import type { RunAction } from "./actions-run";
import { DATA, INFO } from "./data";
import { PIPELINE_MENU, SHARED_MENU } from "./menu";
import { unreadChanges } from "./own-changes";
import type { Changes } from "./own-changes";
import { PIPELINE_KEYS } from "./types";
import type { PageKey, PipelineKey } from "./types";
import { waitingMessages } from "./work";
import type { Work } from "./work";
import { handled, mainCallOver, offerSaid } from "./work-settled";

export interface QuickAction {
  name: string;
  why: string;
  icon: string;
  action: RunAction;
  /** Other words people type for the same thing. */
  also?: string;
}
export interface ActionGroup {
  title: string;
  actions: QuickAction[];
}

const page = (key: PageKey): RunAction => ({ kind: "page", page: key });
const plural = (value: number, one: string, many = `${one}s`) =>
  `${value} ${value === 1 ? one : many}`;

export function doNow(pipeline: PipelineKey, work: Work, changes: Changes): QuickAction[] {
  const waiting = waitingMessages(work);
  const read: QuickAction[] = waiting.length
    ? [
        {
          name: `Read ${plural(waiting.length, INFO[pipeline].draftWord)} before ${waiting.length === 1 ? "it goes" : "they go"} out`,
          why: `About ${plural(Math.max(1, Math.round(waiting.length * 0.8)), "minute")}`,
          icon: "mail",
          action: page("write"),
        },
      ]
    : [];
  if (isNewAccount(work)) return read;
  const written = (name: string, why: string): QuickAction[] =>
    waiting
      .filter((message) => message.about === name)
      .map((message) => ({
        name: `Send the note to ${name}`,
        why,
        icon: "mail",
        action: { kind: "message", id: message.id },
      }));
  const answer = (name: string, why: string): QuickAction[] =>
    work.replySent ? [] : [{ name, why, icon: "edit", action: page("reply") }];
  const call = (name: string, why: string): QuickAction[] =>
    mainCallOver(pipeline, work)
      ? []
      : [{ name, why, icon: "cal", action: page("prep"), also: "meeting interview" }];
  switch (pipeline) {
    case "find":
      return [
        ...answer("Answer Priya Raman", "They ask for a price"),
        ...read,
        ...call("Prepare the call with Ada Moreno", "Wednesday, 15:00"),
      ];
    case "job":
      return [
        {
          name: "Look at the offer from Beacon Maps",
          why: offerSaid(work)?.text ?? "They wait until Friday",
          icon: "file",
          action: page("done"),
        },
        ...(written("Clover Studio", "Closes on Wednesday").length
          ? written("Clover Studio", "Closes on Wednesday")
          : read),
        ...call("Prepare for Saffron Health", "Thursday, 14:00"),
      ];
    case "meet":
      return [
        ...answer("Answer Daniel Osei", "Pick one of two times"),
        ...(handled("notes-hana-yousaf")(work)
          ? []
          : [
              {
                name: "Send Hana the notes you promised",
                why: "Five days late",
                icon: "file",
                action: page("done"),
              },
            ]),
        ...call("Prepare the call with Rafael Lima", "Wednesday, 11:00"),
      ];
    case "map": {
      const fresh = unreadChanges(changes);
      return [
        ...answer("Read why clinics pay per patient", "From Farah Nadeem"),
        ...(fresh
          ? [
              {
                name: `See ${plural(fresh, "thing")} that changed`,
                why: "You have not read them yet",
                icon: "clock",
                action: page("changes"),
              },
            ]
          : []),
        { name: "Finish your brief", why: "Due on Thursday", icon: "file", action: page("brief") },
      ];
    }
  }
}

const more = { kind: "panel", panel: "more" } as const;
const START: Record<PipelineKey, QuickAction[]> = {
  find: [
    { name: "Find more companies", why: "", icon: "search", action: more },
    { name: "Add a company I know", why: "", icon: "plus", action: { kind: "add" } },
    { name: "Read my website again", why: "", icon: "globe", action: page("site") },
  ],
  job: [
    { name: "Find more jobs", why: "", icon: "search", action: more },
    { name: "Add a job I found", why: "", icon: "plus", action: { kind: "add" } },
    {
      name: "Practise an interview out loud",
      why: "",
      icon: "mic",
      action: { kind: "ask", question: "Practise my interview with me" },
    },
  ],
  meet: [
    { name: "Find more people", why: "", icon: "search", action: more },
    { name: "Add someone I know", why: "", icon: "plus", action: { kind: "add" } },
    { name: "Practise my introduction", why: "", icon: "mic", action: page("intro") },
  ],
  map: [
    { name: "Map another part", why: "", icon: "map", action: more },
    { name: "Watch a company", why: "", icon: "eye", action: { kind: "add" } },
    { name: "Share my brief", why: "", icon: "send", action: page("brief") },
  ],
};

const SETTINGS: QuickAction = {
  name: "Settings",
  why: "",
  icon: "gear",
  action: page("set"),
  also: "account email password",
};
const entry = ({ name, icon, page: key }: { name: string; icon: string; page: PageKey }) => ({
  name,
  why: "",
  icon,
  action: page(key),
});

/** Every page of this pipeline that has a place in the menu. */
export const allPages = (pipeline: PipelineKey): QuickAction[] => [
  ...SHARED_MENU.top.map(entry),
  ...PIPELINE_MENU[pipeline].map(entry),
  ...SHARED_MENU.work.map(entry),
  ...SHARED_MENU.decide.map(entry),
  SETTINGS,
];

const otherPipelines = (pipeline: PipelineKey): QuickAction[] =>
  PIPELINE_KEYS.filter((key) => key !== pipeline).map((key) => ({
    name: INFO[key].name,
    why: DATA[key].goal.name,
    icon: INFO[key].icon,
    action: { kind: "switch", pipeline: key },
    also: "switch pipeline",
  }));

const HELP: QuickAction[] = [
  {
    name: "Search everything",
    why: "",
    icon: "search",
    action: { kind: "overlay", name: "search" },
    also: "find look",
  },
  {
    name: "Show me around",
    why: "Four short steps",
    icon: "hand",
    action: { kind: "tour" },
    also: "tour help start",
  },
];

/** What the list shows before anything is typed. A phone has no menu, so there it holds every page. */
export function quickActions(
  pipeline: PipelineKey,
  work: Work,
  changes: Changes,
  phone = false,
): ActionGroup[] {
  const now = doNow(pipeline, work, changes);
  const groups = [
    ...(now.length ? [{ title: "Do now", actions: now }] : []),
    { title: "Start something", actions: START[pipeline] },
  ];
  if (!phone)
    return [
      ...groups,
      {
        title: "Go to",
        actions: allPages(pipeline).filter(({ name }) =>
          ["How we choose", "How we write", "Settings"].includes(name),
        ),
      },
    ];
  return [
    ...groups,
    { title: "Go to", actions: allPages(pipeline).filter(({ name }) => name !== "Home") },
    { title: "Switch pipeline", actions: otherPipelines(pipeline) },
    { title: "Find your way", actions: HELP },
  ];
}

const words = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

/** Keeps the actions that hold every typed word. The start of a word is enough. */
export function matchActions(
  pipeline: PipelineKey,
  work: Work,
  changes: Changes,
  typed: string,
): ActionGroup[] {
  const asked = words(typed);
  const groups = quickActions(pipeline, work, changes, true).map((group) =>
    group.title === "Go to" ? { ...group, actions: allPages(pipeline) } : group,
  );
  return groups
    .map((group) => ({
      ...group,
      actions: group.actions.filter((action) => {
        const has = words(`${action.name} ${action.why} ${action.also ?? ""}`);
        return asked.every((word) => has.some((one) => one.startsWith(word)));
      }),
    }))
    .filter((group) => group.actions.length);
}
