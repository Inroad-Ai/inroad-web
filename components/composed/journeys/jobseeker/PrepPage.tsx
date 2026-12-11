"use client";

import Link from "next/link";
import { useState } from "react";

import { Block } from "@/components/composed/journeys/company/parts";
import { useStages } from "@/components/composed/journeys/jobseeker/useJobseeker";
import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Claim } from "@/components/composed/workspace/Claim";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { companyById, personById } from "@/lib/workspace/fixtures";
import { PREP, type PrepData } from "@/lib/workspace/fixtures/jobseeker";
import type { Company } from "@/lib/workspace/types";

type Result = "well" | "unsure" | "no";

function fallback(company: Company): PrepData {
  return {
    care: company.reasons.slice(0, 3),
    personNote: "No interviewer is named yet. Ask the recruiter who you will meet.",
    stories: [
      {
        id: "fb-s1",
        title: "A service you ran in production",
        why: `Fits ${company.name}'s work: ${company.oneLiner}`,
      },
    ],
    questions: [
      "What would the first 90 days look like in this role?",
      "How does the team decide what to build next?",
    ],
  };
}

function Body({ company }: { company: Company }) {
  const data = PREP[company.id] ?? fallback(company);
  const { stages, move } = useStages();
  const entry = stages[company.id];
  const person = data.personId ? personById(data.personId) : undefined;
  const [result, setResult] = useState<Result | null>(null);
  const [note, setNote] = useState("");

  function choose(r: Result) {
    setResult(r);
    if (r === "no") move(company.id, "Closed", "Not moving forward");
    else move(company.id, "Interviewing");
    setNote(
      `Hi${person ? ` ${person.name.split(" ")[0]}` : ""}, thank you for the time today. I enjoyed hearing about ${company.name}${
        r === "no" ? "" : " and I am keen to talk further"
      }. If it helps, I can send anything else.`,
    );
  }

  return (
    <div>
      <PageTitle
        title={`Prepare for ${company.name}`}
        sub={entry ? `Stage: ${entry.stage}.` : "You have not added this company to Stages yet."}
        actions={
          <Button href={`/companies/${company.id}`} variant="quiet" size="sm">
            Back to company
          </Button>
        }
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Block title="What they care about">
            <ul className="space-y-2 text-sm text-ink">
              {data.care.map((c) => (
                <li key={c.text}>
                  <Claim claim={c} />
                </li>
              ))}
            </ul>
          </Block>
          <Block title="About the person">
            <p className="text-sm text-ink">{data.personNote}</p>
            {person ? (
              <Link
                href={`/contacts/${person.id}`}
                className="mt-2 inline-block text-sm font-sans-semibold text-ink underline underline-offset-4"
              >
                Open {person.name}
              </Link>
            ) : null}
          </Block>
        </div>
        <div className="space-y-6">
          <Block title="Your stories to tell">
            <ol className="space-y-3 text-sm">
              {data.stories.map((s, i) => (
                <li key={s.id} className="rounded-md border border-line p-3">
                  <p className="font-sans-semibold text-ink">
                    {i + 1}. {s.title}
                  </p>
                  <p className="mt-1 text-ink-muted">{s.why}</p>
                </li>
              ))}
            </ol>
          </Block>
          <Block title="Questions to ask">
            <ul className="list-disc space-y-1 pl-5 text-sm text-ink">
              {data.questions.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
          </Block>
        </div>
      </div>

      <Block title="How did it go?" className="mt-8">
        <div className="flex flex-wrap gap-2">
          <Button
            variant={result === "well" ? "primary" : "quiet"}
            size="sm"
            onClick={() => choose("well")}
          >
            It went well
          </Button>
          <Button
            variant={result === "unsure" ? "primary" : "quiet"}
            size="sm"
            onClick={() => choose("unsure")}
          >
            Not sure
          </Button>
          <Button
            variant={result === "no" ? "primary" : "quiet"}
            size="sm"
            onClick={() => choose("no")}
          >
            Not moving forward
          </Button>
        </div>
        {result ? (
          <div className="mt-4 max-w-xl">
            <p role="status" className="text-sm text-ink-muted">
              {result === "no"
                ? `${company.name} moved to Closed as not moving forward.`
                : `${company.name} stays in Interviewing.`}{" "}
              A thank-you is drafted below. Nothing is sent until you approve it.
            </p>
            <Textarea
              aria-label="Thank-you draft"
              className="mt-2"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <div className="mt-2">
              <Button
                href={person ? `/messages/new?person=${person.id}` : "/messages/new"}
                size="sm"
              >
                Review in messages
              </Button>
            </div>
          </div>
        ) : null}
      </Block>
    </div>
  );
}

export function PrepPage({ id }: { id: string }) {
  const company = companyById(id);
  return (
    <Screen what="the prep page">
      {company ? (
        <Body key={company.id} company={company} />
      ) : (
        <EmptyBlock
          title="We could not find this company"
          action={
            <Button href="/companies" variant="quiet" size="sm">
              Back to companies
            </Button>
          }
        >
          Open a company first, then choose Prepare.
        </EmptyBlock>
      )}
    </Screen>
  );
}
