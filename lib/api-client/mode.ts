export type ApiMode = "live" | "mock";

/** next.config.js validates and defaults NEXT_PUBLIC_API_MODE at build time. */
export const API_MODE: ApiMode = process.env.NEXT_PUBLIC_API_MODE === "mock" ? "mock" : "live";
