import type { LayerMap } from "../../overlays/OverlayHost";

import { AskPanel } from "./AskPanel";
import { ConnectPanel } from "./ConnectPanel";
import { HelpDialog } from "./HelpDialog";
import { LeaveDialog } from "./LeaveDialog";
import { NoFitPanel } from "./NoFitPanel";
import { RefinePanel } from "./RefinePanel";
import { RowPanel } from "./RowPanel";
import { SwapDialog } from "./SwapDialog";

export const SETUP_PANELS: LayerMap = {
  ask: AskPanel,
  connect: ConnectPanel,
  nofit: NoFitPanel,
  refine: RefinePanel,
  row: RowPanel,
};
export const SETUP_DIALOGS: LayerMap = {
  help: HelpDialog,
  leave: LeaveDialog,
  swap: SwapDialog,
};
