import type { Metadata } from "next";

import { AuthCentered } from "@/components/composed/auth/AuthSplit";
import { CheckEmail } from "@/components/composed/auth/CheckEmail";

export const metadata: Metadata = { title: "Check your email - Inroad" };

export default function CheckEmailPage() {
  return (
    <AuthCentered>
      <CheckEmail />
    </AuthCentered>
  );
}
