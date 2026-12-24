import { createStore } from "./create-store";

/** Set when someone asks for the tour from another page. Home starts it. */
export const tourWanted = createStore(false);

/** True while Space is held down to talk. Letting go ends the sentence. */
export const spaceHeld = createStore(false);
