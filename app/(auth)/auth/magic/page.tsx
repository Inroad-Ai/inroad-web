import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthCentered } from "@/components/composed/auth/AuthSplit";
import { MagicSignIn } from "@/components/composed/auth/MagicSignIn";

export const metadata: Metadata = { title: "Signing you in - Inroad" };

export default function MagicPage() {
  return (
    <AuthCentered>
      <Suspense>
        <MagicSignIn />
      </Suspense>
    </AuthCentered>
  );
}
