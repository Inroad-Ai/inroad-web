/** How the id of a letter starts when it follows from a card or an item. */
export const REMINDER = "reminder-";
export const ANSWER = "answer-";
export const THANKS = "thanks-";
export const AFTER = "after-";

/** Only the first note to a job carries the resume. Every later letter talks to people who have it. */
export const isApplication = (id: string) =>
  ![REMINDER, ANSWER, THANKS, AFTER, "offer-"].some((start) => id.startsWith(start));
