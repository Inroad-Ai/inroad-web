import type { ChatAction } from "./chat-types";
import type { PipelineKey } from "./types";
import type { OverlayKey } from "./ui-store";

/** Everything a quick action, a search result or a spoken command can do. */
export type RunAction =
  | ChatAction
  | { kind: "switch"; pipeline: PipelineKey }
  | { kind: "overlay"; name: OverlayKey }
  | { kind: "chat"; id: string }
  | { kind: "newChat" }
  | { kind: "add" }
  | { kind: "leaveOut"; names: string[] }
  | { kind: "readAll" }
  | { kind: "tour" }
  | { kind: "intro"; said: string }
  | { kind: "undo" }
  | { kind: "back" }
  | { kind: "close" };
