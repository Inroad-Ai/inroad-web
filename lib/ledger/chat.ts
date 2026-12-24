import { createStore } from "./create-store";

/** A question asked from anywhere in the product, waiting for the chat page to answer it. */
export const pendingQuestion = createStore<{ question: string; about: string } | null>(null);
