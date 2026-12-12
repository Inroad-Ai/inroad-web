import { API_MODE } from "@/lib/api-client/mode";

/** True only when NEXT_PUBLIC_API_MODE=mock. The default is the real API. */
export const MOCK_MODE = API_MODE === "mock";

/** Signs mock sessions so the route guards can read them. Not a secret, and
 * never used outside mock mode. */
export const MOCK_JWT_SECRET = "inroad-mock-session-key-not-a-secret";
