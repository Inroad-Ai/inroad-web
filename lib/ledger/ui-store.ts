import { createStore } from "./create-store";

export type OverlayKey = "actions" | "search" | "voice" | "tour";

export interface Toast {
  id: number;
  text: string;
  undo?: () => void;
}

export interface UiState {
  /** Side panel in view, with the thing it is about. */
  panel: { name: string; arg?: string } | null;
  overlay: OverlayKey | null;
  dialog: { name: string; arg?: string } | null;
  popover: string | null;
  toast: Toast | null;
}

export const uiStore = createStore<UiState>({
  panel: null,
  overlay: null,
  dialog: null,
  popover: null,
  toast: null,
});

let toastCount = 0;

export const openPanel = (name: string, arg?: string) =>
  uiStore.set((ui) => ({ ...ui, panel: { name, arg }, popover: null, overlay: null }));
export const closePanel = () => uiStore.set((ui) => ({ ...ui, panel: null }));
export const openOverlay = (overlay: OverlayKey) =>
  uiStore.set((ui) => ({ ...ui, overlay, panel: null, popover: null }));
export const closeOverlay = () => uiStore.set((ui) => ({ ...ui, overlay: null }));
export const openDialog = (name: string, arg?: string) =>
  uiStore.set((ui) => ({ ...ui, dialog: { name, arg }, popover: null }));
export const closeDialog = () => uiStore.set((ui) => ({ ...ui, dialog: null }));
export const togglePopover = (id: string) =>
  uiStore.set((ui) => ({ ...ui, popover: ui.popover === id ? null : id }));
export const closePopover = () => uiStore.set((ui) => ({ ...ui, popover: null }));
export const closeEverything = () =>
  uiStore.set((ui) => ({ ...ui, panel: null, overlay: null, dialog: null, popover: null }));

export function showToast(text: string, undo?: () => void): void {
  toastCount += 1;
  const toast: Toast = { id: toastCount, text, undo };
  uiStore.set((ui) => ({ ...ui, toast, popover: null }));
}
export const hideToast = () => uiStore.set((ui) => ({ ...ui, toast: null }));
