import { SignJWT, jwtVerify } from "jose";

import { ACCESS_TOKEN_TTL_SECONDS, REFRESH_TOKEN_TTL_SECONDS } from "@/lib/auth-native/constants";

import { MOCK_JWT_SECRET } from "./config";

function key(): Uint8Array {
  if (!MOCK_JWT_SECRET) {
    throw new Error("Set NEXT_PUBLIC_MOCK_JWT_SECRET to the same value as JWT_SECRET.");
  }
  return new TextEncoder().encode(MOCK_JWT_SECRET);
}

async function sign(userId: string, type: "access" | "refresh", ttl: number): Promise<string> {
  return new SignJWT({ typ: type })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${ttl}s`)
    .sign(key());
}

export async function issueTokens(userId: string) {
  return {
    access_token: await sign(userId, "access", ACCESS_TOKEN_TTL_SECONDS),
    refresh_token: await sign(userId, "refresh", REFRESH_TOKEN_TTL_SECONDS),
    token_type: "bearer",
  };
}

async function verify(token: string, type: "access" | "refresh"): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    return payload.typ === type && typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}

export const userIdFromAccess = (token: string) => verify(token, "access");

/** Stateless on purpose: the edge middleware calls this with no localStorage. */
export async function refreshAccess(refreshToken: string): Promise<string | null> {
  const userId = await verify(refreshToken, "refresh");
  return userId ? sign(userId, "access", ACCESS_TOKEN_TTL_SECONDS) : null;
}
