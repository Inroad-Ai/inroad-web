import type { Metadata } from "next";

import { LoginAside } from "@/components/composed/auth/AuthAsides";
import { AuthSplit } from "@/components/composed/auth/AuthSplit";
import { AuthEntry } from "@/components/composed/auth/AuthEntry";

export const metadata: Metadata = { title: "Sign in - Inroad" };

export default function LoginPage() {
  return (
    <AuthSplit aside={<LoginAside />}>
      <AuthEntry mode="login" />
    </AuthSplit>
  );
}
