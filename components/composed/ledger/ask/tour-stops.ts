import type { PipelineKey } from "@/lib/ledger/types";

export interface TourStop {
  /** Finds the real part of the page that the card points at. */
  target: string;
  title: string;
  text: string;
}

const END: Record<PipelineKey, string> = {
  find: "a customer",
  job: "an offer",
  meet: "a real talk",
  map: "an answer",
};

export const tourStops = (pipeline: PipelineKey): TourStop[] => [
  {
    target: ".swc",
    title: "Your pipeline lives here",
    text: "See how far you are. Press it to switch to another pipeline.",
  },
  {
    target: ".riv",
    title: "The whole way in one picture",
    text: `From everything we read to ${END[pipeline]}. Press a step to open it.`,
  },
  {
    target: ".hero",
    title: "One thing to do next",
    text: "We pick it for you and write the first version.",
  },
  {
    target: ".akg",
    title: "Ask or talk, on every page",
    text: "It knows what you look at, so you can say “this one”.",
  },
  {
    target: ".tab5",
    title: "Everything is one press away",
    text: "Talk with the blue button. Press More for every other page.",
  },
];

/** A part that is hidden, for example the menu on a phone, has no place to point at. */
export const placeOf = (stop: TourStop): DOMRect | null => {
  const part = document.querySelector(`.ledger ${stop.target}`);
  const box = part?.getBoundingClientRect();
  return box && box.width > 0 && box.height > 0 ? box : null;
};
