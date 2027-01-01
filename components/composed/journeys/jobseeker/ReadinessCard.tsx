"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { ExcludedPlacesPicker } from "@/components/composed/profile/ExcludedPlacesPicker";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Select } from "@/components/ui/Select";
import { TagInput } from "@/components/ui/TagInput";
import { TextLink } from "@/components/ui/TextLink";
import { Choices, toggle } from "@/components/composed/journeys/jobseeker/Choices";
import { FieldLine } from "@/components/composed/journeys/jobseeker/FieldLine";
import {
  ApiError,
  answerReadiness,
  fetchProfile,
  fetchReadiness,
  startMatchRun,
  type Profile,
  type Readiness,
  type ReadinessAnswers,
  type ReadinessQuestion,
} from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { REGION_OPTIONS, regionsToSave, toggleRegion, type RegionOption } from "@/lib/onboarding";
import { invalidate } from "@/lib/data/use-live";

export const LEVEL_LABEL: Record<Readiness["level"], string> = {
  not_ready: "Needs more detail",
  basic: "Basic",
  good: "Good",
  strong: "Strong",
};

const WAYS = [
  { value: "remote", label: "Remote" },
  { value: "hybrid", label: "Hybrid" },
  { value: "onsite", label: "Onsite" },
  { value: "relocation", label: "Open to relocation" },
] as const;

type Way = (typeof WAYS)[number]["value"];

interface Draft {
  roles: string[];
  location: string;
  ways: Way[];
  regions: RegionOption[];
  years: string;
  skills: string[];
  leaveOut: string[];
  field: string;
  credential: string;
  credentialWhere: string;
  specialties: string[];
  shifts: string[];
  portfolio: string;
}

const EMPTY: Draft = {
  roles: [],
  location: "",
  ways: [],
  regions: [],
  years: "",
  skills: [],
  leaveOut: [],
  field: "",
  credential: "",
  credentialWhere: "",
  specialties: [],
  shifts: [],
  portfolio: "",
};

const MAX_SPECIALTIES = 6;

/** The answers the profile already holds, so a question starts from them
 * rather than from blank. Answers typed but not saved yet (titles, years,
 * skills, a licence) are not here, so a profile reload keeps them. */
function fromProfile(profile: Profile | null): Partial<Draft> {
  if (!profile) return {};
  const ways = WAYS.map((w) => w.value).filter((w) =>
    (profile.work_preference as string[]).includes(w),
  );
  const regions = REGION_OPTIONS.map((r) => r.value).filter((r) =>
    (profile.regions as string[] | undefined)?.includes(r),
  );
  return {
    location: profile.location ?? "",
    ways,
    regions,
    leaveOut: profile.excluded_places ?? [],
    field: profile.career_field ?? "",
    specialties: profile.specialties ?? [],
    shifts: profile.shifts ?? [],
    portfolio: profile.portfolio_url ?? "",
  };
}

/** Only the questions shown, and only the ones answered: an omitted answer
 * leaves that part of the profile as it is. */
function toAnswers(questions: ReadinessQuestion[], draft: Draft): ReadinessAnswers {
  const kinds = new Set(questions.map((q) => q.kind));
  const body: ReadinessAnswers = {};
  if (kinds.has("titles") && draft.roles.length) body.roles = draft.roles;
  if (kinds.has("where") && draft.ways.length) {
    body.where = {
      location: draft.location.trim() || null,
      work_preference: draft.ways,
      regions: regionsToSave(draft.ways, draft.regions),
    };
  }
  if (kinds.has("years") && draft.years.trim() !== "") {
    const years = Number(draft.years);
    if (Number.isFinite(years)) body.years = years;
  }
  if (kinds.has("skills") && draft.skills.length) body.skills = draft.skills;
  if (kinds.has("leave_out") && draft.leaveOut.length) body.excluded_places = draft.leaveOut;
  if (kinds.has("field") && draft.field) body.field = draft.field;
  if (kinds.has("credentials") && draft.credential.trim()) {
    body.credentials = [
      { name: draft.credential.trim(), where: draft.credentialWhere.trim() || null },
    ];
  }
  if (kinds.has("specialty") && draft.specialties.length) body.specialties = draft.specialties;
  if (kinds.has("shifts") && draft.shifts.length) {
    body.shifts = draft.shifts as NonNullable<ReadinessAnswers["shifts"]>;
  }
  if (kinds.has("portfolio") && draft.portfolio.trim()) body.portfolio_url = draft.portfolio.trim();
  return body;
}

/** On the profile page, and on Home while a search cannot start: the job seeker's profile strength and the few
 * questions that raise it, worked out again after every answer. Answers are
 * saved straight to the profile, so the form below reloads after a save
 * (onSaved) and the card waits while the form has unsaved edits (locked):
 * otherwise one save would overwrite the other. */
export function ReadinessCard({
  goalId,
  profile,
  locked,
  onSaved,
  onImport,
  className = "mt-6",
}: {
  goalId: string;
  profile: Profile | null;
  locked: boolean;
  onSaved: (profile: Profile | null) => void;
  onImport: () => void;
  /** Where the page puts it: the space above. */
  className?: string;
}) {
  const [readiness, setReadiness] = useState<Readiness | null>(null);
  const [hidden, setHidden] = useState(false);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);

  // Fetched again whenever the profile changes: a form save or a resume
  // changes what is missing.
  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const token = await requireAccessToken();
        setReadiness(await fetchReadiness(goalId, token, controller.signal));
      } catch (caught) {
        if (controller.signal.aborted) return;
        // Off, or no profile yet: the rest of the home page carries on without it.
        if (caught instanceof ApiError && [404, 409].includes(caught.status)) setHidden(true);
        else setError(caught instanceof Error ? caught.message : "Could not check your profile.");
      }
    })();
    return () => controller.abort();
  }, [goalId, profile]);

  useEffect(() => setDraft((current) => ({ ...current, ...fromProfile(profile) })), [profile]);

  if (hidden || (readiness && readiness.level === "strong" && !readiness.questions.length)) {
    return null;
  }
  if (!readiness) {
    return error ? <Notice className="mb-4">{error}</Notice> : null;
  }

  const questions = readiness.questions.filter((q) => q.kind !== "import");
  const offersImport = readiness.questions.some((q) => q.kind === "import");
  const answers = toAnswers(questions, draft);
  const hasAnswer = Object.keys(answers).length > 0;
  const whereNeedsAWay =
    questions.some((q) => q.kind === "where") && draft.location.trim() !== "" && !draft.ways.length;

  /** True once the answers are saved, even if what follows (reloading the
   * profile, starting a search) fails: that is reported on its own. */
  async function save(body: ReadinessAnswers = answers): Promise<boolean> {
    setBusy(true);
    setError(null);
    const wasReady = readiness?.ready_to_search ?? false;
    let token: string;
    let next: Readiness;
    try {
      token = await requireAccessToken();
      next = await answerReadiness(goalId, body, token);
      setReadiness(next);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save your answers.");
      setBusy(false);
      return false;
    }
    try {
      const saved = await fetchProfile(token);
      onSaved(saved);
      invalidate("profile");
    } catch {
      setError("Your answers are saved. Reload the page before editing the form below.");
    }
    try {
      if (next.ready_to_search && !wasReady) {
        await startMatchRun(token);
        invalidate("match");
        setSearching(true);
      }
    } catch {
      // The answers are saved; "Update my matches" starts the search by hand.
    }
    setBusy(false);
    return true;
  }

  async function lookAgain() {
    setBusy(true);
    setError(null);
    try {
      await startMatchRun(await requireAccessToken());
      invalidate("match");
      setSearching(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not start the search.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      aria-label="Profile strength"
      className={`${className} rounded-md border border-line p-4`}
    >
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-sans-semibold text-ink">
          Profile strength: {LEVEL_LABEL[readiness.level]}
        </h2>
        <span className="text-sm text-ink-muted">{readiness.score} / 100</span>
      </div>
      <ProgressBar value={readiness.score / 100} label="Profile strength" className="mt-2" />
      <p className="mt-2 text-sm text-ink-muted">
        {readiness.ready_to_search
          ? "A stronger profile finds better fits. Answer what you can."
          : "We need a few facts before we can search. Save your answers and the search starts."}
      </p>
      <FieldLine
        readiness={readiness}
        profile={profile}
        disabled={busy || locked}
        onSave={(body) => save(body)}
      />

      {offersImport ? (
        <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-ink">
          Have a resume? Add it and we fill most of this in. The file itself is not kept.
          <Button variant="ghost" size="xs" className="max-sm:h-11" onClick={onImport}>
            Add resume
          </Button>
        </p>
      ) : null}

      {questions.length ? (
        <div className="mt-3 space-y-4">
          {questions.map((q) => (
            <Question
              key={q.id}
              question={q}
              draft={draft}
              setDraft={setDraft}
              shiftOptions={readiness.shift_options ?? []}
            />
          ))}
          {whereNeedsAWay ? (
            <p className="text-sm text-ink-muted">
              Tick at least one way of working to save where you want to work.
            </p>
          ) : null}
          {locked ? (
            <p className="text-sm text-ink-muted">
              Save your profile changes below first, then save these answers.
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              className="max-sm:h-11"
              onClick={() => save()}
              disabled={busy || locked || !hasAnswer}
            >
              {busy ? "Saving" : "Save answers"}
            </Button>
          </div>
        </div>
      ) : readiness.next_actions.length ? (
        <ul className="mt-3 divide-y divide-line">
          {readiness.next_actions.map((gap) => (
            <li key={gap.key} className="py-2 text-sm text-ink">
              {gap.text}
            </li>
          ))}
        </ul>
      ) : null}

      {readiness.ready_to_search ? (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          {searching ? (
            <p className="text-sm text-ink-muted">
              A new search for companies and openings has started with your latest answers. It takes
              a minute or two; what it finds shows on <TextLink href="/overview">Home</TextLink>.
            </p>
          ) : (
            <Button
              variant="quiet"
              size="xs"
              className="border-solid max-sm:h-11"
              onClick={lookAgain}
              disabled={busy}
            >
              Search again with these answers
            </Button>
          )}
        </div>
      ) : null}
      {error ? <Notice className="mt-2">{error}</Notice> : null}
    </section>
  );
}

function Question({
  question,
  draft,
  setDraft,
  shiftOptions,
}: {
  question: ReadinessQuestion;
  draft: Draft;
  setDraft: (next: Draft) => void;
  shiftOptions: Readiness["shift_options"];
}) {
  const id = `readiness-${question.id}`;
  switch (question.kind) {
    case "titles":
      return (
        <Field label={question.prompt} htmlFor={id}>
          <TagInput
            value={draft.roles}
            onChange={(roles) => setDraft({ ...draft, roles })}
            placeholder="Job title, e.g. Site Engineer"
            addLabel="Add role"
          />
          {question.suggestions?.length ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {(question.suggestions ?? []).map((s) => (
                <Button
                  key={s}
                  variant="ghost"
                  size="xs"
                  className="max-sm:h-11"
                  onClick={() =>
                    draft.roles.includes(s)
                      ? null
                      : setDraft({ ...draft, roles: [...draft.roles, s] })
                  }
                >
                  {s}
                </Button>
              ))}
            </div>
          ) : null}
        </Field>
      );
    case "where":
      return (
        <fieldset>
          <legend className="text-sm font-sans-semibold text-ink">{question.prompt}</legend>
          <Input
            id={id}
            className="mt-2"
            value={draft.location}
            placeholder="City, country"
            onChange={(e) => setDraft({ ...draft, location: e.target.value })}
          />
          <div className="mt-2 flex flex-wrap gap-4 max-sm:grid max-sm:grid-cols-2 max-sm:gap-y-0">
            {WAYS.map((w) => (
              <label
                key={w.value}
                className="flex items-center gap-2 text-sm text-ink max-sm:min-h-11"
              >
                <Checkbox
                  checked={draft.ways.includes(w.value)}
                  onChange={() => setDraft({ ...draft, ways: toggle(draft.ways, w.value) })}
                />
                {w.label}
              </label>
            ))}
          </div>
          {draft.ways.includes("relocation") ? (
            <div className="mt-2 flex flex-wrap gap-4 max-sm:grid max-sm:grid-cols-2 max-sm:gap-y-0">
              {REGION_OPTIONS.map((r) => (
                <label
                  key={r.value}
                  className="flex items-center gap-2 text-sm text-ink max-sm:min-h-11"
                >
                  <Checkbox
                    checked={draft.regions.includes(r.value)}
                    onChange={() =>
                      setDraft({ ...draft, regions: toggleRegion(draft.regions, r.value) })
                    }
                  />
                  {r.label}
                </label>
              ))}
            </div>
          ) : null}
        </fieldset>
      );
    case "years":
      return (
        <Field label={question.prompt} htmlFor={id}>
          <Input
            id={id}
            type="number"
            min={0}
            max={60}
            step={0.5}
            inputMode="decimal"
            value={draft.years}
            onChange={(e) => setDraft({ ...draft, years: e.target.value })}
          />
        </Field>
      );
    case "skills":
      return (
        <Field label={question.prompt} htmlFor={id}>
          <TagInput
            value={draft.skills}
            onChange={(skills) => setDraft({ ...draft, skills })}
            placeholder={`A skill or tool, ${question.placeholder ?? "e.g. Excel"}`}
            addLabel="Add skill"
          />
        </Field>
      );
    case "leave_out":
      return (
        <ExcludedPlacesPicker
          selected={draft.leaveOut}
          onChange={(leaveOut) => setDraft({ ...draft, leaveOut })}
        />
      );
    case "field":
      return (
        <Field label={question.prompt} htmlFor={id}>
          <Select
            id={id}
            className="w-full"
            value={draft.field}
            onChange={(e) => setDraft({ ...draft, field: e.target.value })}
          >
            <option value="">Pick your field</option>
            {(question.options ?? []).map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </Field>
      );
    case "credentials":
      return (
        <fieldset>
          <legend className="text-sm font-sans-semibold text-ink">{question.prompt}</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <Input
              id={id}
              aria-label="Licence or certificate"
              value={draft.credential}
              placeholder="Licence or certificate"
              onChange={(e) => setDraft({ ...draft, credential: e.target.value })}
            />
            <Input
              aria-label="Where it is registered"
              value={draft.credentialWhere}
              placeholder={question.where_hint ?? "Where it is registered"}
              onChange={(e) => setDraft({ ...draft, credentialWhere: e.target.value })}
            />
          </div>
          {question.suggestions?.length ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {(question.suggestions ?? []).map((s) => (
                <Button
                  key={s}
                  variant="ghost"
                  size="xs"
                  className="max-sm:h-11"
                  aria-pressed={draft.credential === s}
                  onClick={() => setDraft({ ...draft, credential: s })}
                >
                  {s}
                </Button>
              ))}
            </div>
          ) : null}
        </fieldset>
      );
    case "specialty":
      return (
        <Choices
          legend={question.prompt}
          options={question.options ?? []}
          selected={draft.specialties}
          limit={MAX_SPECIALTIES}
          onChange={(specialties) => setDraft({ ...draft, specialties })}
        />
      );
    case "shifts":
      return (
        <Choices
          legend={question.prompt}
          options={shiftOptions ?? []}
          selected={draft.shifts}
          onChange={(shifts) => setDraft({ ...draft, shifts })}
        />
      );
    case "portfolio":
      return (
        <Field label={question.prompt} htmlFor={id}>
          <Input
            id={id}
            type="url"
            inputMode="url"
            value={draft.portfolio}
            placeholder={question.placeholder ?? "Link to your work"}
            onChange={(e) => setDraft({ ...draft, portfolio: e.target.value })}
          />
        </Field>
      );
    default:
      return null;
  }
}
