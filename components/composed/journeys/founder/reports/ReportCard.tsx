import type { ReactNode } from "react";

import { Card } from "@/components/ui/Card";

export function ReportCard({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Card className="min-w-0">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-sans-semibold text-ink">{title}</h3>
        {action}
      </div>
      {children}
    </Card>
  );
}
