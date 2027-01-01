import type { Metadata } from "next";

import { AuthEntry } from "@/components/composed/auth/AuthEntry";
import { AuthSplit } from "@/components/composed/auth/AuthSplit";
import { ReturnPathSync } from "@/components/composed/auth/ReturnPathSync";
import { safeReturnPath, signInReason } from "@/lib/return-path";
import { OPEN_GRAPH } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sign in - IntroLee",
  description: "Sign in to your IntroLee account.",
  robots: { index: false, follow: true },
  openGraph: { ...OPEN_GRAPH, url: "/login" },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  const returnTo = safeReturnPath(Array.isArray(next) ? next[0] : next);

  return (
    <AuthSplit>
      <ReturnPathSync path={returnTo} />
      <AuthEntry mode="login" notice={signInReason(returnTo)} />
    </AuthSplit>
  );
}
