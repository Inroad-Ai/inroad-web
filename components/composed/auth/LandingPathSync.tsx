"use client";

import { useEffect } from "react";

import type { JourneyId } from "@/lib/api-client/pending-paths";
import { rememberLandingPath } from "@/lib/journeys/landing-path";

/** Keeps the path picked on the home page through sign-up and email confirmation. */
export function LandingPathSync({ path }: { path: JourneyId }) {
  useEffect(() => rememberLandingPath(path), [path]);
  return null;
}
