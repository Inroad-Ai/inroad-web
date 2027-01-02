import type { Metadata } from "next";

import { AuthCentered } from "@/components/composed/auth/AuthSplit";
import { GoogleCallback } from "@/components/composed/auth/GoogleCallback";

export const metadata: Metadata = { title: "Signing you in - Introlee" };

export default function GoogleCallbackPage() {
  return (
    <AuthCentered>
      <GoogleCallback />
    </AuthCentered>
  );
}
