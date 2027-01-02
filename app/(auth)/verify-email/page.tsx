import type { Metadata } from "next";

import { AuthSplit } from "@/components/composed/auth/AuthSplit";
import { VerifyEmail } from "@/components/composed/auth/VerifyEmail";

export const metadata: Metadata = {
  title: "Confirming your email - Introlee",
  robots: { index: false, follow: true },
};

// Reads the token from the query string at request time.
export const dynamic = "force-dynamic";

export default function VerifyEmailPage() {
  return (
    <AuthSplit>
      <VerifyEmail />
    </AuthSplit>
  );
}
