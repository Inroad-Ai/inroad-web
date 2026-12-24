import { pageHref } from "./routes";
import type { PipelineKey } from "./types";

/** The message page, opened on one message. */
export const messageHref = (pipeline: PipelineKey, id: string) =>
  `${pageHref(pipeline, "write")}?message=${encodeURIComponent(id)}`;

/** The list, already narrowed to a word. */
export const listHref = (pipeline: PipelineKey, word: string) =>
  `${pageHref(pipeline, "list")}?find=${encodeURIComponent(word)}`;
