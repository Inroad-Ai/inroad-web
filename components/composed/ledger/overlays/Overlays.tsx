"use client";

import { AskPanel } from "../ask/AskPanel";
import { QuickActions } from "../ask/QuickActions";
import { SearchEverything } from "../ask/SearchEverything";
import { Tour } from "../ask/Tour";
import { useHoldSpace } from "../ask/use-hold-space";
import { useTourStart } from "../ask/use-tour-start";
import { VoiceOverlay } from "../ask/VoiceOverlay";
import { LikePanel } from "../daily/LikePanel";
import { NamesPanel } from "../daily/NamesPanel";
import { TaskPanel } from "../daily/TaskPanel";
import { AppPanel } from "../decide/AppPanel";
import { DeleteAccountDialog } from "../decide/DeleteAccountDialog";
import { LeaveOutPanel } from "../decide/LeaveOutPanel";
import { PlansPanel } from "../decide/PlansPanel";
import { SignPanel } from "../decide/SignPanel";
import { WishPanel } from "../decide/WishPanel";
import { CloseCallPanel } from "../list/CloseCallPanel";
import { FilterPanel } from "../list/FilterPanel";
import { ItemPanel } from "../list/ItemPanel";
import { MorePanel } from "../list/MorePanel";
import { LostPanel } from "../board/LostPanel";
import { NotFitPanel } from "../messages/NotFitPanel";
import { RefinePanel } from "../messages/RefinePanel";
import { SourcePanel } from "../own/SourcePanel";

import { OverlayHost } from "./OverlayHost";
import { useShortcuts } from "./use-shortcuts";

const PANELS = {
  item: ItemPanel,
  asks: AskPanel,
  more: MorePanel,
  filt: FilterPanel,
  lost: LostPanel,
  src: SourcePanel,
  cl: CloseCallPanel,
  task: TaskPanel,
  refine: RefinePanel,
  nofit: NotFitPanel,
  app: AppPanel,
  wish: WishPanel,
  left: LeaveOutPanel,
  plans: PlansPanel,
  sign: SignPanel,
  names: NamesPanel,
  like: LikePanel,
};
const DIALOGS = { del: DeleteAccountDialog };
const OVERLAYS = {
  actions: QuickActions,
  search: SearchEverything,
  voice: VoiceOverlay,
  tour: Tour,
};

export function Overlays() {
  useShortcuts();
  useHoldSpace();
  useTourStart();
  return <OverlayHost panels={PANELS} dialogs={DIALOGS} overlays={OVERLAYS} />;
}
