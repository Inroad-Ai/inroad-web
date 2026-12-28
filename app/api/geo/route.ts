import { NextResponse, type NextRequest } from "next/server";

import { ipPlaceFromHeaders } from "@/lib/onboarding/geo";

// The answer depends on the caller's connection, so it is never cached or prerendered.
export const dynamic = "force-dynamic";

/** The caller's rough place from the host's IP headers. Nulls when the host adds none. */
export function GET(request: NextRequest) {
  return NextResponse.json(ipPlaceFromHeaders(request.headers), {
    headers: { "Cache-Control": "no-store" },
  });
}
