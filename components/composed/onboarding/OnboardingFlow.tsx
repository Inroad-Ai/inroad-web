"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  ApiError,
  completeOnboarding,
  fetchGoals,
  fetchMe,
  fetchOnboardingDraft,
  fetchProfile,
  retryOnboardingLookup,
  saveHelper,
  saveOnboardingDraft,
  understandOnboarding,
  type CurrentUser,
  type ProductReadRun,
  type ProductSuggestion,
  type ProfileUpsert,
} from "@/lib/api-client/client";
import type {
  JourneyId,
  OnboardingDraft,
  PrefillRow,
  UnderstandResult,
} from "@/lib/api-client/pending-paths";
import { requireAccessToken } from "@/lib/auth-native/browser";
import {
  firstProductOf,
  saveFounderProduct,
  startFirstWork,
  startFounderSearch,
  startReadMySite,
  type ProductRef,
} from "@/lib/data/founder";
import { FEATURES } from "@/lib/features";
import { clearLandingPath, readLandingPath, readLandingText } from "@/lib/journeys/landing-path";
import { NO_TALK, talkFromDraft, understandingWithCard } from "@/lib/onboarding/intake";
import {
  checkAnswers,
  firstProduct,
  intentFromAnswers,
  type FirstProduct,
} from "@/lib/founder/first-product";
import { clearSetupAnswers, readSetupAnswers, writeSetupAnswers } from "@/lib/founder/setup-draft";
import {
  checkRequired,
  formFrom,
  intentFrom,
  websiteFrom,
  websiteIn,
  withDefaults,
  type ProductForm,
} from "@/lib/founder/product";
import { fillFromSite, sourceRows, type SiteRow } from "@/lib/founder/site-read";

import { FounderSetupFrame } from "@/components/composed/journeys/founder/FounderSetupFrame";
import { SearchResults } from "@/components/composed/journeys/founder/results/SearchResults";
import { WhatYouGet } from "@/components/composed/journeys/founder/WhatYouGet";

import { OnboardingFrame } from "./OnboardingFrame";
import { scrollToInvalid } from "@/components/composed/journeys/founder/live/ProductSaveBar";
import { StepCheckProduct } from "./StepCheckProduct";
import { StepFound, splitFullName, type LookupState } from "./StepFound";
import { StepHelper } from "./StepHelper";
import { StepIntake } from "./StepIntake";
import { StepPath, type PathIntent } from "./StepPath";
import { StepProduct } from "./StepProduct";
import { StepReading } from "./StepReading";
import { StepTell } from "./StepTell";
import { StepUnderstood } from "./StepUnderstood";

const POLL_EVERY_MS = 2000;
const POLL_WINDOW_MS = 20_000;

const EMPTY: OnboardingDraft = {
  lookup_status: "nothing",
  step: 1,
  rows: [],
  name: null,
  about: "",
  goal: "",
  journey: null,
  intake_questions: 0,
};

function lookupState(draft: OnboardingDraft): LookupState {
  if (draft.lookup_status === "pending") return "loading";
  return draft.lookup_status === "failed" ? "down" : draft.lookup_status;
}

function splitName(name: string | null, email: string): [string, string] {
  const parts = (name ?? email.split("@")[0]).trim().split(/\s+/);
  return [parts[0] ?? "", parts.slice(1).join(" ")];
}

interface RowsStep {
  target: ProductRef;
  website: string;
  found: ProductSuggestion | null;
  form: ProductForm;
  site: SiteRow[];
}

const hasFullName = (name: string | null) => splitFullName(name)[1] !== "";

export function OnboardingFlow() {
  const router = useRouter();
  const params = useSearchParams();
  const [token, setToken] = useState<string | null>(null);
  const [me, setMe] = useState<CurrentUser | null>(null);
  const [draft, setDraft] = useState<OnboardingDraft>(EMPTY);
  const [lookup, setLookup] = useState<LookupState>("loading");
  const [understood, setUnderstood] = useState<UnderstandResult | null>(null);
  const [fatal, setFatal] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [product, setProduct] = useState<FirstProduct | null>(null);
  const [checkProduct, setCheckProduct] = useState(false);
  const [reading, setReading] = useState<{ target: ProductRef; website: string } | null>(null);
  const [rows, setRows] = useState<RowsStep | null>(null);
  const [finding, setFinding] = useState<ProductRef | null>(null);
  const [kept, setKept] = useState(false);
  // Set once the founder's pipeline exists, so going back never creates a second one.
  const setupTarget = useRef<ProductRef | null>(null);
  const [talk, setTalk] = useState(NO_TALK);
  // Set when the person asks to change what they told the conversation.
  const [reopenTalk, setReopenTalk] = useState(false);
  // Set when the person leaves the conversation for the two fixed questions.
  const [shortForm, setShortForm] = useState(false);
  const [checkRows, setCheckRows] = useState(false);
  const started = useRef(false);
  const finishing = useRef(false);
  const initialStep = useRef(params.get("step"));

  const step = Math.min(Math.max(Number(params.get("step")) || 1, 1), 5);

  const go = useCallback(
    (next: number) => {
      setError(null);
      router.push(`/onboarding?step=${next}`);
    },
    [router],
  );

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    (async () => {
      try {
        const access = await requireAccessToken();
        const [user, profile, goals, saved] = await Promise.all([
          fetchMe(access),
          fetchProfile(access),
          fetchGoals(access),
          fetchOnboardingDraft(access),
        ]);
        // Onboarded means a profile and at least one goal, in any status.
        if (profile && goals.length > 0) {
          router.replace("/overview");
          return;
        }
        setToken(access);
        setMe(user);
        const stored = readSetupAnswers(user.id);
        if (stored) {
          setProduct(stored);
          setKept(true);
        }
        const typed = readLandingText();
        if (saved) {
          setDraft(typed && !saved.about.trim() ? { ...saved, about: typed } : saved);
          setTalk(talkFromDraft(saved));
          setLookup(lookupState(saved));
          if (!initialStep.current && saved.step > 1)
            router.replace(`/onboarding?step=${saved.step}`);
        } else {
          if (typed) setDraft({ ...EMPTY, about: typed });
          setLookup("nothing");
        }
        setReady(true);
      } catch {
        setFatal("We could not load your account. Refresh to try again.");
      }
    })();
  }, [router]);

  useEffect(() => {
    if (!token || lookup !== "loading") return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    const startedAt = Date.now();
    const tick = async () => {
      try {
        const latest = await fetchOnboardingDraft(token);
        if (cancelled) return;
        if (latest && latest.lookup_status !== "pending") {
          setDraft((current) => ({ ...current, rows: latest.rows, name: latest.name }));
          setLookup(lookupState(latest));
          return;
        }
      } catch {
        // A failed poll is retried until the window closes.
      }
      if (Date.now() - startedAt > POLL_WINDOW_MS) {
        setLookup("down");
        return;
      }
      timer = setTimeout(tick, POLL_EVERY_MS);
    };
    timer = setTimeout(tick, POLL_EVERY_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [token, lookup]);

  const retryLookup = useCallback(async () => {
    if (!token) return;
    try {
      await retryOnboardingLookup(token);
      setLookup("loading");
    } catch (caught) {
      // Still running on the server: wait for it again rather than call it a failure.
      if (caught instanceof ApiError && caught.code === "lookup_in_progress") setLookup("loading");
      else setError("We could not start that again. Try in a moment.");
    }
  }, [token]);

  const patch = useCallback(
    (next: Partial<OnboardingDraft>, toStep?: number) => {
      const merged = { ...draft, ...next, step: Math.max(draft.step, toStep ?? step) };
      setDraft(merged);
      if (token) {
        saveOnboardingDraft(merged, token).catch(() => undefined);
      }
    },
    [draft, step, token],
  );

  const run = useCallback(async (work: () => Promise<void>, fallback: string) => {
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (caught) {
      setError(
        caught instanceof ApiError && caught.code === "unreadable" ? "unreadable" : fallback,
      );
    } finally {
      setBusy(false);
    }
  }, []);

  const [landingPath, setLandingPath] = useState<JourneyId | null>(null);
  const [landingText, setLandingText] = useState("");
  useEffect(() => {
    setLandingPath(readLandingPath());
    setLandingText(readLandingText());
  }, []);

  const suggested: JourneyId = understood?.suggested_journey ?? draft.journey ?? "explore";
  const rowsByKey = useMemo(() => new Map(draft.rows.map((row) => [row.key, row])), [draft.rows]);
  const answered = draft.about.trim().length > 0;
  const ending = shortForm ? null : talk.ending;

  const autoRead = useRef(false);
  // The read-back is not stored, so a reload on step 3 reads the saved answers again by itself.
  useEffect(() => {
    if (step !== 3 || understood || !token || !ready || !answered || busy || autoRead.current)
      return;
    autoRead.current = true;
    void understand();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, understood, token, ready, answered, busy]);

  async function finishIntake(text: { about: string; goal: string }) {
    if (!token) return;
    setReopenTalk(false);
    await run(async () => {
      const result = await understandOnboarding(text.about, text.goal, token);
      setUnderstood(result);
      patch({ about: text.about, goal: text.goal, journey: result.suggested_journey }, 3);
      go(3);
    }, "We could not read that just now. Try again.");
  }

  function leaveIntake(text: string, chosen: boolean) {
    setShortForm(true);
    setTalk(NO_TALK);
    // A goal read from answers the person has since rewritten must not survive them.
    const goal = talk.ending ? "" : draft.goal;
    patch({ about: text, goal });
    // What they already wrote answers the short form's first question, so read it instead
    // of asking it again. The short form stays for when they chose it or the read fails.
    if (!chosen && text.trim()) void finishIntake({ about: text, goal });
  }

  function changeAnswers() {
    // A talk cut off mid question was finished in the short form, so the saved text is newer.
    if (talk.question) setShortForm(true);
    setReopenTalk(true);
    go(2);
  }

  async function understand() {
    if (!token) return;
    await run(async () => {
      const result = await understandOnboarding(draft.about, draft.goal, token);
      setUnderstood(result);
      patch({ journey: result.suggested_journey }, 3);
      go(3);
    }, "We could not read that just now. Try again.");
  }

  async function confirmProfile() {
    if (!token || !me) return;
    await run(async () => {
      const stated = understood?.about.find((row) => row.label === "Name")?.value;
      const fullName = draft.name?.trim() || (stated && stated !== "Not stated" ? stated : null);
      if (!hasFullName(fullName)) {
        go(1);
        setError("Add your first and last name.");
        return;
      }
      const fields = understood?.fields;
      const read = understood?.about.find((row) => row.label === "Role")?.value;
      // Someone who only says "find my next role" is searching for the work they do now.
      const heldRole =
        rowsByKey.get("role")?.value ?? (read && read !== "Not stated" ? read : null);
      const confirmed = {
        fields: {
          target_roles: fields?.target_roles.length
            ? fields.target_roles
            : heldRole
              ? [heldRole]
              : [],
          work_preference: fields?.work_preference ?? [],
          regions: fields?.regions ?? [],
          location: fields?.location ?? null,
          years_experience: fields?.years_experience ?? null,
          skills: fields?.skills ?? [],
        },
        intent: draft.confirmed?.intent ?? {},
      };
      const merged = { ...draft, name: fullName, confirmed, step: Math.max(draft.step, 4) };
      await saveOnboardingDraft(merged, token);
      setDraft(merged);
      go(4);
    }, "We could not save your answers. Try again.");
  }

  function profileFromDraft(email: string): ProfileUpsert | null {
    const fields = draft.confirmed?.fields;
    const [first, last] = splitName(draft.name, email);
    if (!fields || !last) return null;
    const value = (key: PrefillRow["key"]) => rowsByKey.get(key)?.value ?? null;
    return {
      first_name: first,
      last_name: last,
      email,
      phone: null,
      location: value("location") ?? fields.location,
      target_roles: fields.target_roles,
      work_preference: fields.work_preference,
      regions: fields.regions,
      skills: fields.skills.length ? fields.skills : undefined,
      // Read from "who you are"; omitted when not stated so a saved answer stays.
      stated_years: fields.years_experience ?? undefined,
      linkedin_url: value("linkedin"),
      github_url: value("github"),
      portfolio_url: value("website"),
      x_url: value("x"),
      summary: draft.about,
    };
  }

  async function chooseJourney(journey: JourneyId, intent: PathIntent) {
    if (!token || !me || finishing.current) return;
    const profile = profileFromDraft(me.email);
    if (!profile) {
      go(1);
      setError("Add your first and last name.");
      return;
    }
    clearLandingPath();
    if (journey === "founder") {
      // The goal is created at the end of step 5, with the product.
      patch({ journey }, 5);
      go(5);
      return;
    }
    setDraft((current) => ({ ...current, journey }));
    let sent = intent;
    if (journey === "job_seeker") {
      const role = typeof intent.target_role === "string" ? intent.target_role.trim() : "";
      if (role) profile.target_roles = [role];
      sent = {};
    }
    finishing.current = true;
    await run(async () => {
      try {
        await completeOnboarding({ journey, profile, title: draft.goal, intent: sent }, token);
      } catch (caught) {
        finishing.current = false;
        throw caught;
      }
      if (journey === "meet_people" && FEATURES.helperStep) {
        go(5);
        return;
      }
      router.replace("/overview");
      router.refresh();
    }, "We could not finish your setup. Try again.");
  }

  async function finishFounder(answers: FirstProduct) {
    if (!token || !me || (finishing.current && !setupTarget.current)) return;
    setCheckProduct(true);
    if (Object.keys(checkAnswers(answers)).length > 0) return;
    const again = setupTarget.current;
    if (again) return restartFounder(again, answers);
    const profile = profileFromDraft(me.email);
    if (!profile) {
      go(1);
      setError("Add your first and last name.");
      return;
    }
    finishing.current = true;
    await run(async () => {
      let goalId: string;
      try {
        const done = await completeOnboarding(
          {
            journey: "founder",
            profile,
            title: draft.goal,
            intent: { ...intentFromAnswers(answers) },
          },
          token,
        );
        goalId = done.goal.id;
      } catch (caught) {
        finishing.current = false;
        throw caught;
      }
      clearSetupAnswers(me.id);
      const website = answers.hasSite ? websiteFrom(answers.website) : null;
      try {
        const first = await firstProductOf(goalId);
        if (first) {
          setupTarget.current = first;
          if (website) {
            await startReadMySite(first, website);
            setReading({ target: first, website });
            return;
          }
          await startFirstWork(first, null);
          setFinding(first);
          return;
        }
      } catch {
        // Setup is saved; Home offers the same start again.
      }
      router.replace("/overview");
      router.refresh();
    }, "We could not finish your setup. Try again.");
  }

  async function restartFounder(target: ProductRef, answers: FirstProduct) {
    const website = answers.hasSite ? websiteFrom(answers.website) : null;
    await run(async () => {
      if (website) {
        await startReadMySite(target, website);
        setRows(null);
        setReading({ target, website });
        return;
      }
      await saveFounderProduct(target, intentFromAnswers(answers));
      await startFounderSearch(target);
      setRows(null);
      setFinding(target);
    }, "We could not start that again. Try again in a moment.");
  }

  async function readAgain() {
    if (!rows) return;
    await run(async () => {
      await startReadMySite(rows.target, rows.website);
      setReading({ target: rows.target, website: rows.website });
      setRows(null);
    }, "We could not read your site again. Try again.");
  }

  function readDone(read: ProductReadRun | null) {
    if (!reading) return;
    const base = formFrom(intentFromAnswers(product ?? firstProduct(draft.goal, null)));
    const found = read?.product ?? null;
    setRows({
      target: reading.target,
      website: reading.website,
      found,
      form: found
        ? fillFromSite(base, found, reading.website)
        : { ...base, website: reading.website },
      site: sourceRows(found, reading.website),
    });
    setReading(null);
  }

  async function startSearch() {
    if (!rows) return;
    setCheckRows(true);
    if (Object.keys(checkRequired(rows.form)).length > 0) {
      scrollToInvalid();
      return;
    }
    await run(async () => {
      await saveFounderProduct(rows.target, intentFrom(withDefaults(rows.form)));
      await startFounderSearch(rows.target);
      setFinding(rows.target);
    }, "We could not start your search. Try again.");
  }

  function openHome() {
    router.replace("/overview");
    router.refresh();
  }

  async function finishHelper(offer: string | null, visible: boolean) {
    if (!token) return;
    await run(async () => {
      if (offer) await saveHelper({ offer, visible }, token);
      router.replace("/overview");
      router.refresh();
    }, "We could not save that. Try again.");
  }
  if (fatal) {
    return (
      <OnboardingFrame step={1}>
        <Notice>{fatal}</Notice>
      </OnboardingFrame>
    );
  }

  if (!ready) {
    return (
      <OnboardingFrame step={step}>
        <div className="grid max-w-2xl gap-4" role="status" aria-label="Looking you up">
          <Skeleton className="h-8 w-80" />
          <Skeleton className="h-24 w-full rounded-md" />
          <Skeleton className="h-24 w-full rounded-md" />
        </div>
      </OnboardingFrame>
    );
  }

  if (step === 1) {
    const named = hasFullName(draft.name);
    return (
      <OnboardingFrame
        step={1}
        width="wide"
        footer={
          <>
            <span />
            <Button onClick={() => go(2)} disabled={!named}>
              Continue
            </Button>
          </>
        }
      >
        <StepFound
          lookup={lookup}
          draft={draft}
          token={token}
          onChange={(rows, name) => patch({ rows, name })}
          onRetry={retryLookup}
          onAbout={(about) => {
            if (!draft.about.trim()) patch({ about });
          }}
          onThin={(company) => {
            patch({
              rows: [
                ...draft.rows.filter((row) => row.key !== "company"),
                { key: "company", value: company, source: "told", basis: "told" },
              ],
            });
            setLookup("found");
          }}
        />
        {error ? (
          <Notice boxed className="mt-6 max-w-xl">
            {error}
          </Notice>
        ) : null}
      </OnboardingFrame>
    );
  }

  if (step === 2 && FEATURES.intake && !shortForm && token) {
    return (
      <OnboardingFrame
        step={2}
        footer={
          <Button variant="ghost" onClick={() => go(1)}>
            Back
          </Button>
        }
      >
        <StepIntake
          token={token}
          rows={draft.rows}
          lookup={lookup}
          initialText={draft.about}
          talk={talk}
          reopen={reopenTalk}
          onTalk={setTalk}
          onFallback={leaveIntake}
          onDone={(text) => void finishIntake(text)}
        />
        {error ? (
          <Notice boxed className="mt-6">
            {error === "unreadable"
              ? "We did not understand that. Write a few words about what you do."
              : error}
          </Notice>
        ) : null}
      </OnboardingFrame>
    );
  }

  if (step === 2) {
    return (
      <OnboardingFrame
        step={2}
        footer={
          <>
            <Button variant="ghost" onClick={() => go(1)}>
              Back
            </Button>
            <Button loading={busy} disabled={!answered} onClick={understand}>
              Continue
            </Button>
          </>
        }
      >
        <StepTell
          about={draft.about}
          goal={draft.goal}
          unreadable={error === "unreadable"}
          error={error && error !== "unreadable" ? error : null}
          disabled={busy}
          onChange={(next) => patch(next)}
        />
      </OnboardingFrame>
    );
  }

  if (step === 3) {
    if (!understood) {
      return (
        <OnboardingFrame
          step={3}
          footer={
            <Button loading={busy} onClick={understand} disabled={!answered}>
              Read my answers again
            </Button>
          }
        >
          <Notice tone="neutral">
            Your answers are saved. Read them again to see how we understood you.
          </Notice>
          {!answered ? (
            <p className="mt-3 text-sm text-ink-muted">
              Nothing to read yet.{" "}
              <button className="underline" onClick={() => go(2)}>
                Go back to your answers
              </button>
            </p>
          ) : null}
        </OnboardingFrame>
      );
    }
    return (
      <StepUnderstood
        result={shortForm ? understood : understandingWithCard(understood, talk.slots)}
        summary={shortForm ? undefined : ending?.reason}
        busy={busy}
        error={error}
        onBack={() => go(2)}
        onEdit={changeAnswers}
        onConfirm={confirmProfile}
      />
    );
  }

  if (step === 4) {
    return (
      <OnboardingFrame
        step={4}
        footer={
          <Button variant="ghost" disabled={busy} onClick={() => go(3)}>
            Back
          </Button>
        }
      >
        <StepPath
          suggested={suggested}
          preferred={landingPath}
          about={draft.about}
          goal={draft.goal}
          initialIntent={draft.confirmed?.intent ?? {}}
          askJobTitle={(draft.confirmed?.fields.target_roles.length ?? 0) === 0}
          busy={busy}
          error={error}
          intake={ending}
          onAddMore={changeAnswers}
          onChoose={chooseJourney}
        />
      </OnboardingFrame>
    );
  }

  if (finding) {
    return (
      <FounderSetupFrame
        stage="results"
        width="full"
        leaveHref="/overview"
        saved
        onBack={() => setFinding(null)}
      >
        <SearchResults target={finding} onLeave={openHome} />
      </FounderSetupFrame>
    );
  }

  if (reading) {
    return (
      <FounderSetupFrame stage="results" saved onBack={() => setReading(null)}>
        <StepReading target={reading.target} website={reading.website} onRead={readDone} />
      </FounderSetupFrame>
    );
  }

  if (rows) {
    return (
      <FounderSetupFrame stage="results" onBack={() => setRows(null)}>
        <StepCheckProduct
          website={rows.website}
          found={rows.found}
          form={rows.form}
          checking={checkRows}
          busy={busy}
          error={error}
          onChange={(patch) => setRows({ ...rows, form: { ...rows.form, ...patch } })}
          onFind={() => void startSearch()}
          onReadAgain={() => void readAgain()}
        />
      </FounderSetupFrame>
    );
  }

  if (draft.journey === "founder") {
    const answers = product ?? {
      ...firstProduct(draft.goal, rowsByKey.get("company")?.value ?? null),
      website: websiteFrom(landingText) ?? websiteIn(draft.about) ?? websiteIn(draft.goal) ?? "",
    };
    return (
      <FounderSetupFrame
        saved={kept}
        onBack={busy || setupTarget.current ? undefined : () => go(4)}
      >
        <StepProduct
          aside={<WhatYouGet />}
          submit={
            <Button loading={busy} onClick={() => void finishFounder(answers)}>
              Find my customers
            </Button>
          }
          answers={answers}
          errors={checkProduct ? checkAnswers(answers) : {}}
          suggestedSite={rowsByKey.get("website")?.value ?? null}
          error={error}
          onChange={(next) => {
            const value = { ...answers, ...next };
            setProduct(value);
            setKept(me ? writeSetupAnswers(me.id, value) : false);
          }}
        />
      </FounderSetupFrame>
    );
  }

  return (
    <OnboardingFrame step={4} optional>
      <StepHelper busy={busy} error={error} onFinish={finishHelper} />
    </OnboardingFrame>
  );
}
