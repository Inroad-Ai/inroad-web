import type { ProductSuggestion } from "@/lib/api-client/client";
import type { ProductRef } from "@/lib/data/founder";
import { siteAnswers, missingAnswers } from "@/lib/founder/site-report";

import { ReportFixes } from "./ReportFixes";
import { ReportPreview } from "./ReportPreview";
import { ReportStats } from "./ReportStats";

export function SiteReport({
  target,
  address,
  name,
  found,
}: {
  target: ProductRef;
  address: string;
  name: string;
  /** The last finished read of the site. */
  found: ProductSuggestion;
}) {
  const answers = siteAnswers(found);
  return (
    <div className="mb-8 grid gap-4">
      <ReportStats
        target={target}
        found={answers.length - missingAnswers(answers).length}
        total={answers.length}
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <ReportPreview address={address} name={name} answers={answers} />
        <ReportFixes key={address} answers={answers} />
      </div>
    </div>
  );
}
