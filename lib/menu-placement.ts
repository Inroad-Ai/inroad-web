export interface Box {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

const GAP = 8;
const MARGIN = 8;

/** Where a fixed-position menu goes: under its trigger, flipped above it when
 * there is not room below and there is more above, and kept inside the
 * viewport sideways. Returns viewport coordinates. */
export function placeMenu({
  trigger,
  menu,
  viewport,
  align,
}: {
  trigger: Box;
  menu: { width: number; height: number };
  viewport: { width: number; height: number };
  align: "left" | "right";
}): { top: number; left: number; flipped: boolean } {
  const below = viewport.height - trigger.bottom - GAP - MARGIN;
  const above = trigger.top - GAP - MARGIN;
  const flipped = menu.height > below && above > below;

  const wanted = flipped ? trigger.top - GAP - menu.height : trigger.bottom + GAP;
  const top = Math.max(MARGIN, Math.min(wanted, viewport.height - menu.height - MARGIN));

  const edge = align === "right" ? trigger.right - menu.width : trigger.left;
  const left = Math.max(MARGIN, Math.min(edge, viewport.width - menu.width - MARGIN));

  return { top, left, flipped };
}
