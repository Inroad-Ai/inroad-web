import type { Metadata } from "next";

import { AuthCentered } from "@/components/composed/auth/AuthSplit";
import { GoogleMock } from "@/components/composed/auth/GoogleMock";

export const metadata: Metadata = { title: "Choose an account - Inroad" };

export default function GooglePage() {
  return (
    <AuthCentered>
      <GoogleMock />
    </AuthCentered>
  );
}
