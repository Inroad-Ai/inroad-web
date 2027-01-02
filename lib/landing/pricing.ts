/** The same numbers as the defaults in inroad-api's settings (INROAD_PRO_*, INROAD_PACK_*,
 * INROAD_FREE_* and INROAD_CREDITS_*). Change them in both places. */
export const PLANS = [
  {
    name: "Free",
    price: "$0",
    per: "",
    note: "For trying it out, for as long as you like.",
    points: ["Free uses every month, listed below", "All four pipelines", "No card needed"],
    action: "Start free",
  },
  {
    name: "Pro",
    price: "$19",
    per: "a month",
    note: "For looking every week.",
    points: [
      "800 credits every month",
      "Files and pictures in Ask Introlee",
      "Cancel any time, keep it until the month ends",
    ],
    action: "Get Pro",
  },
  {
    name: "Small pack",
    price: "$10",
    per: "once",
    note: "For one short push.",
    points: ["350 credits", "Use them within 30 days", "No subscription"],
    action: "Buy small pack",
  },
  {
    name: "Large pack",
    price: "$25",
    per: "once",
    note: "For a busy month.",
    points: ["1,000 credits", "Use them within 30 days", "No subscription"],
    action: "Buy large pack",
  },
];

export const COSTS = [
  { action: "Message draft", free: "5", credits: "1 credit" },
  { action: "Company research", free: "3", credits: "5 credits" },
  { action: "Job search", free: "3", credits: "10 credits" },
  { action: "Customer search", free: "3", credits: "20 credits" },
  { action: "People search", free: "3", credits: "20 credits" },
  { action: "File or picture in Ask", free: "None", credits: "2 credits, only on Pro" },
];

export const PRICING_NOTE =
  "Free uses start again on the 1st of each month and are used before credits. Pro has credits instead of free uses. A run that fails is not counted.";
