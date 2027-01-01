import type { Metadata } from "next";

import { AuthEntry } from "@/components/composed/auth/AuthEntry";
import { AuthSplit } from "@/components/composed/auth/AuthSplit";
import { LandingPathSync } from "@/components/composed/auth/LandingPathSync";
import { parseLandingPath } from "@/lib/journeys/landing-path";
import { publicPage } from "@/lib/site";

export const metadata: Metadata = {
  title: "Create your account - IntroLee",
  description:
    "Start free with no card. Tell IntroLee your goal: customers, a job, people to meet or a market to understand.",
  ...publicPage("/signup"),
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ path?: string | string[] }>;
}) {
  const { path } = await searchParams;
  const startingPath = parseLandingPath(Array.isArray(path) ? path[0] : path);

  return (
    <AuthSplit>
      {startingPath ? <LandingPathSync path={startingPath} /> : null}
      <AuthEntry mode="signup" path={startingPath} />
    </AuthSplit>
  );
}
