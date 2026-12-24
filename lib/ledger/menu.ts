import type { PageKey, PipelineKey } from "./types";

export interface MenuEntry {
  name: string;
  icon: string;
  page: PageKey;
  /** Where the number beside the name comes from. `board` draws small bars instead. */
  count?: "items" | "messages" | "board" | "changes";
}

export const PIPELINE_MENU: Record<PipelineKey, MenuEntry[]> = {
  find: [
    { name: "Companies", icon: "build", page: "list", count: "items" },
    { name: "Emails", icon: "mail", page: "write", count: "messages" },
    { name: "Deals", icon: "cols", page: "board", count: "board" },
    { name: "Website report", icon: "globe", page: "site" },
  ],
  job: [
    { name: "Jobs", icon: "case", page: "list", count: "items" },
    { name: "Notes", icon: "mail", page: "write", count: "messages" },
    { name: "Applications", icon: "cols", page: "board", count: "board" },
    { name: "Your resume", icon: "file", page: "resume" },
    { name: "What jobs ask for", icon: "bars", page: "asks" },
  ],
  meet: [
    { name: "People", icon: "ppl", page: "list", count: "items" },
    { name: "Messages", icon: "mail", page: "write", count: "messages" },
    { name: "Conversations", icon: "cols", page: "board", count: "board" },
    { name: "How you are connected", icon: "flow", page: "links" },
    { name: "Your introduction", icon: "user", page: "intro" },
  ],
  map: [
    { name: "Market map", icon: "map", page: "mmap" },
    { name: "Companies", icon: "build", page: "list", count: "items" },
    { name: "What changed", icon: "clock", page: "changes", count: "changes" },
    { name: "Questions", icon: "chat", page: "board", count: "board" },
    { name: "Your brief", icon: "file", page: "brief" },
  ],
};

export const SHARED_MENU = {
  top: [
    { name: "Home", icon: "home", page: "home" },
    { name: "Ask InRoad", icon: "chat", page: "ask" },
    { name: "Tasks", icon: "task", page: "tasks" },
    { name: "Notifications", icon: "bell", page: "notes" },
  ],
  work: [
    { name: "Live work", icon: "flow", page: "live" },
    { name: "History", icon: "clock", page: "history" },
    { name: "Reports", icon: "bars", page: "reports" },
  ],
  decide: [
    { name: "How we choose", icon: "filter", page: "rules" },
    { name: "How we write", icon: "edit", page: "words" },
    { name: "What InRoad knows", icon: "brain", page: "knows" },
    { name: "Connections", icon: "link", page: "conn" },
  ],
} as const satisfies Record<string, readonly MenuEntry[]>;
