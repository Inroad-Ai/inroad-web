/** This branch runs on in-browser mock data only. There is no backend. */
export const MOCK_MODE = true;

/** Signs mock sessions so the route guards can read them. Not a secret. */
export const MOCK_JWT_SECRET = "inroad-mock-session-key-not-a-secret";
