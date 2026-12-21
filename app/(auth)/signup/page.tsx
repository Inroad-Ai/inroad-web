import type { Metadata } from "next";

import { SignupAside } from "@/components/composed/auth/AuthAsides";
import { AuthSplit } from "@/components/composed/auth/AuthSplit";
import { AuthEntry } from "@/components/composed/auth/AuthEntry";

export const metadata: Metadata = { title: "Create your account - Inroad" };

export default function SignupPage() {
  return (
    <AuthSplit aside={<SignupAside />}>
      <AuthEntry mode="signup" />
    </AuthSplit>
  );
}
