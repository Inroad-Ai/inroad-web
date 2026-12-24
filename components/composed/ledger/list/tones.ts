export type Tone = "gr" | "bl" | "am" | "rd" | "no";

const FIT: Record<string, Tone> = {
  Strong: "gr",
  Good: "bl",
  Partial: "am",
  "Fits all": "gr",
  "Fits most": "bl",
  "Fits some": "am",
  "Same problem": "bl",
  "You can help": "gr",
};
const STAGE: Record<string, Tone> = {
  Written: "am",
  Ready: "am",
  Replied: "bl",
  Answered: "bl",
  "Call booked": "bl",
  Interview: "bl",
  Offer: "gr",
  Customer: "gr",
  Met: "gr",
};

export const fitTone = (fit: string): Tone => FIT[fit] ?? "no";
export const stageTone = (stage: string): Tone => STAGE[stage] ?? "no";
