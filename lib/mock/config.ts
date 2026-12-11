/** Mock mode swaps the network for an in-browser API. Never on in production. */
export const MOCK_MODE = process.env.NEXT_PUBLIC_MOCK_MODE === "1";

/** Same throwaway value as JWT_SECRET, so middleware accepts mock tokens. */
export const MOCK_JWT_SECRET = process.env.NEXT_PUBLIC_MOCK_JWT_SECRET ?? "";
