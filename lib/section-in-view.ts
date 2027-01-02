export interface SectionPlace {
  id: string;
  /** How far its top is below the top of the window. Less than 0 once it has scrolled past. */
  top: number;
}

/** The part of a page being read: the last one whose top is above `line`, else the first on
 * the page. Null when none of them is on the page. */
export function sectionAt(places: readonly SectionPlace[], line: number): string | null {
  const down = [...places].sort((a, b) => a.top - b.top);
  return (down.findLast((place) => place.top <= line) ?? down[0])?.id ?? null;
}
