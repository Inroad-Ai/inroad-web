import type { Metadata } from "next";

import { LoginAside } from "@/components/composed/auth/AuthAsides";
import { AuthSplit } from "@/components/composed/auth/AuthSplit";
import { VerifyEmail } from "@/components/composed/auth/VerifyEmail";

export const metadata: Metadata = { title: "Confirming your email - IntroLee" };

// Reads the token from the query string at request time.
export const dynamic = "force-dynamic";

export default function VerifyEmailPage() {
  return (
    <AuthSplit aside={<LoginAside />}>
      <VerifyEmail />
    </AuthSplit>
  );
}
