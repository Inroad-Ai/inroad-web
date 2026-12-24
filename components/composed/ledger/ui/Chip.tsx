type Tone = "gr" | "bl" | "am" | "rd" | "no";

const TONES: Record<string, Tone> = {
  Strong: "gr",
  Good: "bl",
  Partial: "am",
  Verified: "gr",
  Published: "bl",
  "Not public": "no",
  "Says so": "gr",
  "Not known": "no",
  Email: "bl",
  "Contact form": "no",
  LinkedIn: "no",
  Nothing: "gr",
  "No public email": "no",
  "Fits all": "gr",
  "Fits most": "bl",
  "Fits some": "am",
  "Same problem": "bl",
  "You can help": "gr",
  Replied: "bl",
  Answered: "bl",
  Customer: "gr",
  Offer: "gr",
  Met: "gr",
  "Call booked": "bl",
  Interview: "bl",
  Written: "am",
  Ready: "am",
  Sure: "gr",
  Likely: "bl",
  Connected: "gr",
};

/** A short status word. Known words pick their own colour. */
export function Chip({ children, tone }: { children: string; tone?: Tone }) {
  return <span className={`ch ${tone ?? TONES[children] ?? "no"}`}>{children}</span>;
}
