export const PIPELINE_KEYS = ["find", "job", "meet", "map"] as const;
export type PipelineKey = (typeof PIPELINE_KEYS)[number];

export const SHARED_PAGES = [
  "home",
  "ask",
  "tasks",
  "notes",
  "live",
  "history",
  "reports",
  "rules",
  "words",
  "knows",
  "conn",
  "set",
] as const;

export const PIPELINE_PAGES = {
  find: ["list", "write", "reply", "board", "prep", "done", "cmp", "site"],
  job: ["list", "write", "reply", "board", "prep", "done", "cmp", "resume", "asks"],
  meet: ["list", "write", "reply", "board", "prep", "done", "cmp", "links", "intro"],
  map: ["list", "write", "reply", "board", "done", "cmp", "mmap", "changes", "brief"],
} as const satisfies Record<PipelineKey, readonly string[]>;

export type PageKey = (typeof SHARED_PAGES)[number] | (typeof PIPELINE_PAGES)[PipelineKey][number];

export type ViewState = "" | "empty" | "load" | "fail" | "first" | "run" | "sel" | "sent" | "nofit";

/** What a button in the mock data does. `say` is a short confirmation with no other effect. */
export type LedgerAction =
  | { kind: "page"; page: PageKey; state?: ViewState }
  | { kind: "item"; index: number }
  | { kind: "panel"; panel: string }
  | { kind: "setting"; index: number }
  | { kind: "undo" }
  | { kind: "add"; pipeline: PipelineKey }
  | { kind: "say"; text: string }
  | { kind: "none" };

export interface Proof {
  id: string;
  title: string;
  quote: string;
  source: string;
}

export interface ProofGroup {
  title: string;
  proofs: Proof[];
}

export interface DraftLine {
  text: string;
  proofId: string;
}

export interface Draft {
  to: string;
  role: string;
  email: string;
  emailState: string;
  emailNote: string;
  subject: string;
  greeting: string;
  groups: ProofGroup[];
  body: DraftLine[];
  short: DraftLine[];
  leftOut: { text: string; reason: string };
}

export interface SetupFact {
  label: string;
  value: string;
  source: string;
  at: number;
}

export interface SetupLog {
  at: number;
  text: string;
  detail: string;
}

export interface Approval {
  title: string;
  why: string;
  label: string;
  action: LedgerAction;
}

export interface PipelineInfo {
  key: PipelineKey;
  name: string;
  icon: string;
  oneLine: string;
  placeholder: string;
  example: string;
  go: string;
  person: string;
  firstName: string;
  thing: string;
  unit: string;
  unitOne: string;
  title: string;
  doneTitle: string;
  draftWord: string;
  facts: SetupFact[];
  logs: SetupLog[];
  columns: string[];
  rows: string[][];
  draft: Draft;
  firstMenu: { name: string; icon: string; count?: number }[];
  firstApprovals: { title: string; why: string; label: string }[];
  parts?: { name: string; count: number }[];
  news?: { text: string; source: string }[];
}

/** One row of the main table. Fields that a pipeline does not use are left out. */
export interface Item {
  id: string;
  index: number;
  name: string;
  sub: string;
  why: string;
  fit: string;
  /** The fit it came with, kept when the person's own rules change the word. */
  firstFit?: string;
  person?: string;
  emailState?: string;
  stage?: string;
  newest?: string;
  checks?: boolean[];
  role?: string;
  skills?: string;
  missing?: string;
  closes?: string;
  daysLeft?: number;
  sure?: string;
  way?: string;
  started?: string;
  people?: string;
  change?: string;
  changedOn?: string;
  watching?: boolean;
}

export interface BoardCard {
  id: string;
  name: string;
  sub: string;
  label: string;
  action: LedgerAction;
  when: string;
  tone: string;
}

export interface BoardColumn {
  id: string;
  name: string;
  sub: string;
  cards: BoardCard[];
  more: number;
}

export interface Task {
  id: string;
  title: string;
  about: string;
  due: string;
  label: string;
  action: LedgerAction;
  now: boolean;
}

export interface Notification {
  id: string;
  title: string;
  text: string;
  time: string;
  icon: string;
  label: string;
  action: LedgerAction;
  fresh: boolean;
}

export interface HistoryEntry {
  id: string;
  time: string;
  title: string;
  detail: string;
  by: string;
  action: LedgerAction;
}

export interface Thread {
  who: string;
  role: string;
  about: string;
  messages: { from: string; time: string; text: string }[];
  wants: { ask: string; answer: string }[];
  reply: DraftLine[];
  proofs: { id: string; title: string; quote: string }[];
}

export interface Helper {
  name: string;
  does: string;
  spans: { start: number; length: number }[];
  now: string;
}

export interface PipelineData {
  pageNames: { list: string; write: string; board: string };
  verbs: { check: string; more: string; add: string; download: string; updated: string };
  river: { name: string; count: number; tip: string }[];
  goal: { name: string; done: number; total: number };
  greeting: string;
  hero: {
    tag: string;
    title: string;
    quote: string;
    who: string;
    note: string;
    button: string;
    person: string;
    chart?: number[];
  };
  working: { title: string; detail: string; icon: string }[];
  week: WeekDay[];
  approvals: Approval[];
  items: Item[];
  checks: string[];
  views: { name: string; count: number }[];
  detail: {
    line: string;
    why: string;
    facts: { label: string; value: string; source: string }[];
    quotes: { id: string; text: string; source: string }[];
    people: { name: string; role: string; state: string }[];
    activity: { time: string; text: string }[];
  };
  draft: Draft;
  board: BoardColumn[];
  boardNote: string;
  thread: Thread;
  prep?: {
    who: string;
    role: string;
    when: string;
    length: string;
    goal: string;
    say: { title: string; why: string; proofId: string }[];
    questions: { ask: string; answer: string; source: string }[];
    todo: { text: string; done: boolean }[];
    about: string;
  };
  done: {
    title: string;
    text: string;
    who: string;
    steps: { when: string; title: string; detail: string }[];
    quote: { text: string; from: string };
    next: { title: string; detail: string; label: string; action: LedgerAction; icon: string }[];
    side: { title: string; points: { title: string; detail: string }[] };
  };
  report: {
    title: string;
    trend: {
      title: string;
      unit: string;
      points: { label: string; first: number; second: number }[];
      firstName: string;
      secondName: string;
    };
    reasons: { title: string; bars: { name: string; label: string; share: number }[] };
    speed: { title: string; bars: { name: string; value: number }[]; unit: string };
    leftOut: { title: string; bars: { name: string; count: number }[] };
  };
  rules: {
    title: string;
    sliders: { name: string; value: number }[];
    never: string[];
    preview: string[];
  };
  knows: { title: string; facts: { text: string; from: string }[] }[];
  answer: {
    question: string;
    steps: string[];
    html: string;
    chart: { title: string; bars: { name: string; value: number; total: number }[] };
    cards: { name: string; why: string }[];
    action: string;
    followUps: string[];
  };
  spoken: string[];
  tasks: Task[];
  notifications: Notification[];
  history: HistoryEntry[];
  live: {
    title: string;
    helpers: Helper[];
    page: { source: string; before: string; mark: string; after: string };
    found: { name: string; why: string; fit: string; index: number }[];
  };
}

export interface SetupStates {
  noSite: {
    title: string;
    first: string;
    firstValue: string;
    firstFrom: string;
    second: string;
    secondHint: string;
    choices: string[];
    other: string;
  };
  blocked: { title: string; text: string; log: string; button: string };
  fix: { index: number; value: string; source: string };
  nothing: { title: string; text: string; changes: { name: string; adds: string }[] };
  few: { title: string; text: string; button: string };
  sourceDown: { title: string; text: string };
  failed: string;
  sources: { name: string; when: string }[];
  near: { name: string; why: string }[];
}

export interface Extras {
  next: { when: string; title: string; detail: string; label: string; action: LedgerAction }[];
  reportIdeas: { icon: string; title: string; why: string; label: string; action: LedgerAction }[];
  closeCalls: { name: string; why: string; button: string }[];
  beforeAfter: { before: string; after: string; note: string }[];
  questions: { ask: string; why: string; choices: string[] }[];
  connections: { icon: string; name: string; why: string }[];
  talk: string[];
}

/** One day of the week shown on Home. */
export interface WeekDay {
  day: string;
  text: string;
  tone: string;
}
