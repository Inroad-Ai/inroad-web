"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { PageHeader } from "@/components/ui/PageHeader";
import type { ProductRef } from "@/lib/data/founder";

import { LiveBuild } from "../launch/LiveBuild";
import { ProductLauncher } from "../launch/ProductLauncher";
import { GoalGate } from "./GoalGate";

const TITLE = "Find customers for a product";

function AddProduct({ goalId }: { goalId: string }) {
  const router = useRouter();
  const [target, setTarget] = useState<ProductRef | null>(null);
  return (
    <>
      <PageHeader title={TITLE} icon="target" />
      {target ? (
        <LiveBuild target={target} />
      ) : (
        <ProductLauncher goalId={goalId} onStarted={setTarget} onCancel={() => router.back()} />
      )}
    </>
  );
}

/** The same as the side panel, for a link that names this page. */
export function AddProductPage() {
  return <GoalGate title={TITLE}>{(goalId) => <AddProduct goalId={goalId} />}</GoalGate>;
}
