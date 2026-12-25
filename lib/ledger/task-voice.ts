import type { Extras } from "./types";

const ALL = ["", "", "both", "all three", "all four", "all five", "all six", "all seven"];

/** The words of the voice box, with the same number of things as the line above the tasks. */
export function voiceWords([, text]: Extras["talk"], today: number): [string, string] {
  if (today === 0)
    return ["Tell InRoad what you need", "For example: remind me on Friday to write again."];
  if (today === 1) return ["Do it by voice", text.replace(/each (one|\w+) aloud/, "it aloud")];
  return [`Do ${ALL[today] ?? `all ${today}`} by voice`, text];
}
