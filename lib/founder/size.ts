/** How big a company is. The number is an estimate made during the search, not
 * something read from a page, so it is shown as a wide band and says so. */

export type SizeBand = "tiny" | "small" | "medium" | "large" | "unknown";

export const SIZE_BANDS: SizeBand[] = ["tiny", "small", "medium", "large", "unknown"];

export const SIZE_LABEL: Record<SizeBand, string> = {
  tiny: "Up to 10 people",
  small: "11 to 50 people",
  medium: "51 to 200 people",
  large: "Over 200 people",
  unknown: "Size not on their website",
};

/** Under a heading that already says it counts people. */
export const SIZE_SHORT: Record<SizeBand, string> = {
  tiny: "Up to 10",
  small: "11 to 50",
  medium: "51 to 200",
  large: "Over 200",
  unknown: "Not on their website",
};

export function sizeBand(staff: number | null | undefined): SizeBand {
  if (!staff || staff < 0) return "unknown";
  if (staff <= 10) return "tiny";
  if (staff <= 50) return "small";
  return staff <= 200 ? "medium" : "large";
}

export function sizeText(staff: number | null | undefined): string {
  const band = sizeBand(staff);
  return band === "unknown" ? SIZE_LABEL.unknown : `${SIZE_LABEL[band]} (estimate)`;
}
