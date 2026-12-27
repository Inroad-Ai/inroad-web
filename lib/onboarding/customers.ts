/** Find customers in setup: checks on the short answers, in this screen's words. */

import {
  buyerKind,
  checkAnswers,
  type FirstProduct,
  type FirstProductErrors,
} from "@/lib/founder/first-product";

export const LOCAL_NEEDS_CITY = "Local places are found city by city. Add a city to find them.";

/** True when a buyer is a local place, which is found on a map, city by city. */
export const hasLocalBuyers = (answers: FirstProduct): boolean =>
  !answers.hasSite && answers.buyers.some((buyer) => buyerKind(answers, buyer) === "place");

/** What to fix before setup can finish. Same checks as `checkAnswers`; this screen has no
 * "Some cities" choice, so a missing city is asked for in its own words. */
export function customerErrors(answers: FirstProduct): FirstProductErrors {
  const errors = { ...checkAnswers(answers) };
  if (hasLocalBuyers(answers) && answers.scope !== "cities") errors.cities = LOCAL_NEEDS_CITY;
  return errors;
}
