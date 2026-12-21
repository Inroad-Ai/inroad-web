/** Anchors for the landing page's sections, shared by the nav and footer. */
export const SECTION_IDS = {
  top: "top",
  journeys: "journeys",
  how: "how",
  trust: "trust",
  faq: "faq",
} as const;

export const NAV_LINKS = [
  { label: "Journeys", id: SECTION_IDS.journeys },
  { label: "How it works", id: SECTION_IDS.how },
  { label: "FAQ", id: SECTION_IDS.faq },
] as const;
