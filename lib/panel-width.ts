/** How wide a side panel may be made, in pixels. */

export const PANEL_MIN = 384;
/** Some of the page stays in sight, so it is clear the panel is over it. */
const PAGE_LEFT = 120;
export const PANEL_STEP = 48;

/** The widest a panel gets on a screen this wide. */
export const panelMax = (screen: number): number => Math.max(PANEL_MIN, screen - PAGE_LEFT);

export const clampPanel = (width: number, screen: number): number =>
  Math.round(Math.min(panelMax(screen), Math.max(PANEL_MIN, width)));

/** A width kept from an earlier visit, or null when there is none that makes sense. */
export function savedPanel(saved: string | null): number | null {
  if (!saved || !/^\d{2,5}$/.test(saved)) return null;
  const width = Number(saved);
  return width >= PANEL_MIN ? width : null;
}

/** The width after a key press on the panel's edge, or null when the key does nothing there.
 * The edge is on the left, so Left makes the panel wider. */
export function panelAfterKey(key: string, width: number, screen: number): number | null {
  if (key === "ArrowLeft") return clampPanel(width + PANEL_STEP, screen);
  if (key === "ArrowRight") return clampPanel(width - PANEL_STEP, screen);
  if (key === "Home") return PANEL_MIN;
  if (key === "End") return panelMax(screen);
  return null;
}
