"use client";

import { ErrorPanel } from "@/components/composed/ErrorPanel";

export default function RootError({ error }: { error: Error & { digest?: string } }) {
  return <ErrorPanel digest={error.digest} />;
}
