import type { Extras, PipelineData, PipelineInfo, PipelineKey, SetupStates } from "../types";
import * as find from "./find";
import * as job from "./job";
import * as meet from "./meet";
import * as map from "./map";

export const INFO: Record<PipelineKey, PipelineInfo> = {
  find: find.info,
  job: job.info,
  meet: meet.info,
  map: map.info,
};
export const DATA: Record<PipelineKey, PipelineData> = {
  find: find.data,
  job: job.data,
  meet: meet.data,
  map: map.data,
};
export const STATES: Record<PipelineKey, SetupStates> = {
  find: find.states,
  job: job.states,
  meet: meet.states,
  map: map.states,
};
export const EXTRAS: Record<PipelineKey, Extras> = {
  find: find.extras,
  job: job.extras,
  meet: meet.extras,
  map: map.extras,
};
