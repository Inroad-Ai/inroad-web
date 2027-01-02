"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import { capture } from "@/lib/analytics";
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
  type ResumeParseResult,
} from "@/lib/api-client/client";
import type {
  JourneyId,
  OnboardingDraft,
  PrefillRow,
  UnderstandResult,
} from "@/lib/api-client/pending-paths";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { readStorage, writeStorage } from "@/lib/browser-storage";
import {
  firstProductOf,
  saveFounderProduct,
  startFirstWork,
  startFounderSearch,
  startReadMySite,
  type ProductRef,
} from "@/lib/data/founder";
import { FEATURES, journeyAvailable } from "@/lib/features";
import { useVisitor } from "@/hooks/useVisitor";
import { clearLandingPath, readLandingPath, readLandingText } from "@/lib/journeys/landing-path";
import { suggestJourney } from "@/lib/journeys/suggest";
import { regionsToSave } from "@/lib/onboarding";
import {
  confirmAnswers,
  hasFullName,
  skippedAnswers,
  type ConfirmedAnswers,
} from "@/lib/onboarding/confirm";
import { SETUP_COUNTED_KEY, setupEvents, setupMark } from "@/lib/onboarding/setup-events";
import { isUntouched, resumeStep, STEP, stepFromUrl } from "@/lib/onboarding/steps";
import { customerOffers, productStart } from "@/lib/onboarding/customers";
import {
  aboutFromLanding,
  knownPipeline,
  meetStart,
  pipelineName,
  usesResume,
} from "@/lib/onboarding/landing";
import { homeGuess, withVisitorOffers } from "@/lib/onboarding/home";
import {
  arrivalMessage,
  arrivals,
  editedKeys,
  isLive,
  mergeLookup,
  POLL_LIVE_MS,
  POLL_OLD_MS,
  POLL_WINDOW_MS,
} from "@/lib/onboarding/live";
import { MEET_KEYS, replaceKeys } from "@/lib/onboarding/meet";
import { placeOffers } from "@/lib/onboarding/places";
import { rowSourceLabel } from "@/lib/onboarding/summary";
import {
  EMPTY_RESUME,
  hasResume,
  linkAdditions,
  resumeFromParse,
  resumeProfileFields,
} from "@/lib/onboarding/resume";
import { NO_TALK, talkFromDraft } from "@/lib/onboarding/intake";
import { checkAnswers, intentFromAnswers, type FirstProduct } from "@/lib/founder/first-product";
import { clearSetupAnswers, readSetupAnswers, writeSetupAnswers } from "@/lib/founder/setup-draft";
import {
  checkRequired,
  formFrom,
  intentFrom,
  websiteFrom,
  withDefaults,
  type ProductForm,
} from "@/lib/founder/product";
import { fillFromSite, sourceRows, type SiteRow } from "@/lib/founder/site-read";

import { FounderSetupFrame } from "@/components/composed/journeys/founder/FounderSetupFrame";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { LiveBuild } from "@/components/composed/journeys/founder/launch/LiveBuild";
import { WhatYouGet } from "@/components/composed/journeys/founder/WhatYouGet";

import { OnboardingFrame } from "./OnboardingFrame";
import { scrollToInvalid } from "@/components/composed/journeys/founder/live/ProductSaveBar";
import { ResumeCard, type ResumePlace } from "./ResumeCard";
import { StepExplore } from "./StepExplore";
import { StepFound, type LookupState } from "./StepFound";
import { StepHelper } from "./StepHelper";
import { StepIntake } from "./StepIntake";
import { StepJob } from "./StepJob";
import { StepMeet } from "./StepMeet";
import { StepPath, type PathIntent } from "./StepPath";
import { StepProduct } from "./StepProduct";

import { StepTell } from "./StepTell";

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
  // Setup is saved and Home is opening. The button stays busy so nobody presses it twice.
  const [leaving, setLeaving] = useState(false);
  const [ready, setReady] = useState(false);
  const [product, setProduct] = useState<FirstProduct | null>(null);
  const [checkProduct, setCheckProduct] = useState(false);
  const [finding, setFinding] = useState<ProductRef | null>(null);
  const [kept, setKept] = useState(false);
  // Set once the founder's pipeline exists, so going back never creates a second one.
  const setupTarget = useRef<ProductRef | null>(null);
  const [talk, setTalk] = useState(NO_TALK);
  // Set when the person asks to change what they told the conversation.
  const [reopenTalk, setReopenTalk] = useState(false);
  // Set when the person leaves the conversation for the two fixed questions.
  const [shortForm, setShortForm] = useState(false);
  // The optional helper step after Meet people. It has no step number of its own.
  const [helper, setHelper] = useState(false);
  // Once the person edits "Where you live now", a guess from their connection never refills it.
  const [homeEdited, setHomeEdited] = useState(false);
  // The API saves facts source by source, so step 1 shows them as they arrive.
  const [live, setLive] = useState(false);
  const [fresh, setFresh] = useState<Record<string, string>>({});
  const [announce, setAnnounce] = useState("");
  // The person stopped waiting for the lookup. It may still finish on the server.
  const [skippedLookup, setSkippedLookup] = useState(false);
  // What the person changed on step 1. A later poll never overwrites these.
  const edited = useRef(new Set<string>());
  const draftRef = useRef(draft);
  const started = useRef(false);
  const finishing = useRef(false);
  // True until the first answer is saved, so starting setup is counted once.
  const untouched = useRef(false);
  const knownGoalIds = useRef<string[]>([]);
  const initialStep = useRef(params.get("step"));

  const step = stepFromUrl(params.get("step"));
  const visitor = useVisitor(ready && step === STEP.pipeline);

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
        untouched.current = !profile && isUntouched(saved);
        knownGoalIds.current = goals.map((goal) => goal.id);
        setToken(access);
        setMe(user);
        const stored = readSetupAnswers(user.id);
        if (stored) {
          setProduct(stored);
          setKept(true);
        }
        // A website typed on the home page is the product's, and a search for people, a job or
        // a market is what they look for, so neither becomes "about".
        const typed = aboutFromLanding(readLandingText(), readLandingPath());
        if (saved) {
          let loaded = typed && !saved.about.trim() ? { ...saved, about: typed } : saved;
          const asked = initialStep.current ? stepFromUrl(initialStep.current) : saved.step;
          const resumed = resumeStep({ ...loaded, step: asked });
          let target = resumed.step;
          if (resumed.reread) {
            // A draft from the old flow, or one whose confirmed answers were lost: read the
            // saved answers again so the later steps have what they need.
            try {
              const result = await understandOnboarding(loaded.about, loaded.goal, access);
              const done = confirmAnswers({
                result,
                name: loaded.name,
                rows: loaded.rows,
                intent: loaded.confirmed?.intent,
              });
              if (done) {
                loaded = { ...loaded, name: done.name, confirmed: done.confirmed };
                await saveOnboardingDraft(loaded, access);
              } else target = STEP.about;
            } catch {
              target = STEP.words;
            }
          }
          setDraft(loaded);
          setLive(isLive(saved));
          setTalk(talkFromDraft(saved));
          setLookup(lookupState(saved));
          if (target !== stepFromUrl(initialStep.current)) {
            router.replace(`/onboarding?step=${target}`);
          }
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
    draftRef.current = draft;
  }, [draft]);

  useEffect(() => {
    if (!token || lookup !== "loading") return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    const startedAt = Date.now();
    const every = live ? POLL_LIVE_MS : POLL_OLD_MS;
    const take = (latest: OnboardingDraft) => {
      const before = draftRef.current;
      const merged = mergeLookup(before, latest, edited.current);
      setDraft((current) => ({ ...current, ...mergeLookup(current, latest, edited.current) }));
      if (!live) return;
      const came = arrivals(before.rows, merged.rows);
      const keys = Object.keys(came);
      if (keys.length) setFresh((shown) => ({ ...shown, ...came }));
      const message = arrivalMessage(keys, !before.name?.trim() && Boolean(merged.name?.trim()));
      if (message) setAnnounce(message);
    };
    const tick = async () => {
      try {
        const latest = await fetchOnboardingDraft(token);
        if (cancelled) return;
        if (latest) {
          const done = latest.lookup_status !== "pending";
          // An API without `sources` saves the facts at the end, so they arrive together.
          if (live || done) take(latest);
          if (done) {
            setLookup(lookupState(latest));
            return;
          }
        }
      } catch {
        // A failed poll is retried until the window closes.
      }
      if (Date.now() - startedAt > POLL_WINDOW_MS) {
        setLookup("down");
        return;
      }
      timer = setTimeout(tick, every);
    };
    timer = setTimeout(tick, every);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [token, lookup, live]);

  const retryLookup = useCallback(async () => {
    if (!token) return;
    try {
      const restarted = await retryOnboardingLookup(token);
      setSkippedLookup(false);
      setLive(isLive(restarted));
      setDraft((current) => ({ ...current, sources: restarted.sources }));
      setLookup("loading");
    } catch (caught) {
      // Still running on the server: wait for it again rather than call it a failure.
      if (caught instanceof ApiError && caught.code === "lookup_in_progress") setLookup("loading");
      else setError("We could not start that again. Try in a moment.");
    }
  }, [token]);

  function countSetup(userId: string, goalId: string, journey: JourneyId, access: string) {
    const events = setupEvents({
      userId,
      goalId,
      knownGoalIds: knownGoalIds.current,
      counted: readStorage(SETUP_COUNTED_KEY),
    });
    if (events.length) writeStorage(SETUP_COUNTED_KEY, setupMark(userId, goalId));
    for (const event of events) capture(event, access, { journey });
  }

  const saveDraft = useCallback(async (next: OnboardingDraft, access: string) => {
    await saveOnboardingDraft(next, access);
    if (!untouched.current) return;
    untouched.current = false;
    capture("onboarding_started", access, {});
  }, []);

  const patch = useCallback(
    (next: Partial<OnboardingDraft>, toStep?: number) => {
      for (const key of editedKeys(draft, next)) edited.current.add(key);
      const merged = { ...draft, ...next, step: Math.max(draft.step, toStep ?? step) };
      setDraft(merged);
      if (token) {
        saveDraft(merged, token).catch(() => undefined);
      }
    },
    [draft, saveDraft, step, token],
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

  // Picked on the home page: setup asks for the goal once, so step 2 leaves out the goal
  // question and step 3 is passed over. Back from step 4 still opens step 3 to change it.
  const known = knownPipeline(landingPath, journeyAvailable);

  const suggested: JourneyId =
    understood?.suggested_journey ?? suggestJourney(draft.goal, draft.about);
  const rowsByKey = useMemo(() => new Map(draft.rows.map((row) => [row.key, row])), [draft.rows]);
  const ending = shortForm ? null : talk.ending;
  const home = homeGuess({
    rows: draft.rows,
    written: draft.confirmed?.fields.location,
    visitor: homeEdited ? null : visitor,
  });
  const offers = withVisitorOffers(placeOffers(draft.rows, rowSourceLabel), visitor);
  const ask = { token, about: draft.about, goal: draft.goal };

  /** Keeps what the resume holds. Its name and place fill only what is still empty. */
  function addResume(parsed: ResumeParseResult) {
    const location = rowsByKey.get("location")?.value ? null : parsed.location?.trim() || null;
    const named = !draft.name?.trim() && hasFullName(parsed.full_name);
    patch({
      resume: resumeFromParse(parsed),
      name: named ? (parsed.full_name?.trim() ?? null) : draft.name,
      rows: location
        ? [
            ...draft.rows.filter((row) => row.key !== "location"),
            { key: "location", value: location, source: "told", basis: "told" },
          ]
        : draft.rows,
    });
  }

  const resumeCard = (place: ResumePlace) => (
    <ResumeCard
      place={place}
      resume={draft.resume}
      token={token}
      onParsed={addResume}
      onRemove={() => patch({ resume: EMPTY_RESUME })}
    />
  );

  /** Reads the two answers, keeps what was read as the confirmed answers, and opens step 3. */
  async function readAnswers(text: { about: string; goal: string }) {
    if (!token) return;
    await run(async () => {
      const result = await understandOnboarding(text.about, text.goal, token);
      setUnderstood(result);
      const done = confirmAnswers({
        result,
        name: draft.name,
        rows: draft.rows,
        intent: draft.confirmed?.intent,
      });
      if (!done) {
        patch({ about: text.about, goal: text.goal });
        go(STEP.about);
        setError("Add your first and last name.");
        return;
      }
      const next = known ? STEP.pipeline : STEP.pick;
      const merged = {
        ...draft,
        about: text.about,
        goal: text.goal,
        name: done.name,
        confirmed: done.confirmed,
        journey: known ?? draft.journey,
        step: Math.max(draft.step, next),
      };
      await saveDraft(merged, token);
      setDraft(merged);
      if (known) keepLandingSite();
      go(next);
    }, "We could not read that just now. Try again.");
  }

  /** Leaves "In your own words" unanswered. The later screens ask for what they need. */
  function skipWords() {
    if (!token) return;
    if (!hasFullName(draft.name)) {
      go(STEP.about);
      setError("Add your first and last name.");
      return;
    }
    const next = known ? STEP.pipeline : STEP.pick;
    const merged = {
      ...draft,
      confirmed: draft.confirmed ?? skippedAnswers(draft.rows),
      journey: known ?? draft.journey,
      step: Math.max(draft.step, next),
    };
    setDraft(merged);
    saveDraft(merged, token).catch(() => undefined);
    if (known) keepLandingSite();
    go(next);
  }

  /** The website typed on the home page is kept with the founder's answers, so it is still
   * there after the home page choice is cleared or the page is loaded again. */
  function keepLandingSite() {
    if (known !== "founder" || product || !me) return;
    const start = startingProduct();
    if (!start.website) return;
    setProduct(start);
    setKept(writeSetupAnswers(me.id, start));
  }

  function forgetLandingPath() {
    clearLandingPath();
    setLandingPath(null);
  }

  async function finishIntake(text: { about: string; goal: string }) {
    setReopenTalk(false);
    await readAnswers(text);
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
    go(STEP.words);
  }

  /** `guessedHome` fills the location only when nothing the person or a source said does. */
  function profileFromDraft(
    email: string,
    guessedHome: string | null = null,
  ): ProfileUpsert | null {
    const fields = draft.confirmed?.fields;
    const [first, last] = splitName(draft.name, email);
    if (!fields || !last) return null;
    const value = (key: PrefillRow["key"]) => rowsByKey.get(key)?.value ?? null;
    return {
      first_name: first,
      last_name: last,
      email,
      phone: null,
      location: value("location")?.trim() || fields.location || guessedHome,
      target_roles: fields.target_roles,
      work_preference: fields.work_preference,
      regions: regionsToSave(fields.work_preference, fields.regions),
      ...resumeProfileFields(draft.resume, fields.skills),
      // Read from "who you are"; omitted when not stated so a saved answer stays.
      stated_years: fields.years_experience ?? undefined,
      linkedin_url: value("linkedin"),
      github_url: value("github"),
      portfolio_url: value("website"),
      x_url: value("x"),
      summary: draft.about,
    };
  }

  function setFields(next: Partial<ConfirmedAnswers["fields"]>) {
    if (!draft.confirmed) return;
    patch({
      confirmed: { ...draft.confirmed, fields: { ...draft.confirmed.fields, ...next } },
    });
  }

  function setIntent(keys: readonly string[], next: Record<string, unknown>) {
    if (!draft.confirmed) return;
    patch({
      confirmed: {
        ...draft.confirmed,
        intent: replaceKeys(draft.confirmed.intent ?? {}, keys, next),
      },
    });
  }

  /** The `location` row wins over the read location on the profile, so both change. */
  function setLocation(text: string) {
    setHomeEdited(true);
    const value = text.trim() ? text : null;
    const rest = draft.rows.filter((row) => row.key !== "location");
    patch({
      rows: value ? [...rest, { key: "location", value, source: "told", basis: "told" }] : rest,
      confirmed: draft.confirmed
        ? {
            ...draft.confirmed,
            fields: { ...draft.confirmed.fields, location: value?.trim() ?? null },
          }
        : draft.confirmed,
    });
  }

  /** The founder's answers before they change any: the company found in step 1 as the
   * name, and a website from the landing page or what they wrote. */
  function startingProduct(): FirstProduct {
    return productStart({
      about: draft.about,
      goal: draft.goal,
      landingText,
      company: rowsByKey.get("company")?.value ?? null,
    });
  }

  /** Keeps the picked pipeline and what was already read for it, then opens its screen. */
  function pickPipeline(journey: JourneyId, seed: Record<string, string>) {
    const confirmed = draft.confirmed
      ? { ...draft.confirmed, intent: { ...seed, ...(draft.confirmed.intent ?? {}) } }
      : draft.confirmed;
    patch({ journey, confirmed }, STEP.pipeline);
    clearLandingPath();
    go(STEP.pipeline);
  }

  /** Finishes setup for every pipeline except Find customers, which has its own path. */
  async function chooseJourney(journey: JourneyId, intent: PathIntent) {
    if (!token || !me || finishing.current) return;
    const profile = profileFromDraft(
      me.email,
      journey === "job_seeker" ? (home?.value.trim() ?? null) : null,
    );
    if (!profile) {
      go(STEP.about);
      setError("Add your first and last name.");
      return;
    }
    finishing.current = true;
    await run(async () => {
      try {
        const done = await completeOnboarding(
          { journey, profile, title: draft.goal, intent },
          token,
        );
        countSetup(me.id, done.goal.id, journey, token);
      } catch (caught) {
        finishing.current = false;
        throw caught;
      }
      clearLandingPath();
      if (journey === "meet_people" && FEATURES.helperStep) {
        setHelper(true);
        return;
      }
      setLeaving(true);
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
      go(STEP.about);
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
        countSetup(me.id, goalId, "founder", token);
      } catch (caught) {
        finishing.current = false;
        throw caught;
      }
      clearSetupAnswers(me.id);
      clearLandingPath();
      const website = answers.hasSite ? websiteFrom(answers.website) : null;
      try {
        const first = await firstProductOf(goalId);
        if (first) {
          setupTarget.current = first;
          if (website) {
            await startReadMySite(first, website);
          } else {
            await startFirstWork(first, null);
          }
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
        await saveFounderProduct(target, intentFromAnswers(answers));
        await startReadMySite(target, website);
      } else {
        await saveFounderProduct(target, intentFromAnswers(answers));
        await startFounderSearch(target);
      }
      setFinding(target);
    }, "We could not start that again. Try again in a moment.");
  }

  function openHome() {
    router.replace("/overview");
    router.refresh();
  }

  async function finishHelper(offer: string | null, visible: boolean) {
    if (!token) return;
    await run(async () => {
      if (offer) await saveHelper({ offer, visible }, token);
      setLeaving(true);
      router.replace("/overview");
      router.refresh();
    }, "We could not save that. Try again.");
  }
  if (fatal) {
    return (
      <OnboardingFrame step={1}>
        <ErrorBlock what="your account" onRetry={() => window.location.reload()} />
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

  if (helper) {
    return (
      <OnboardingFrame step={STEP.pipeline} optional>
        <StepHelper busy={busy || leaving} error={error} onFinish={finishHelper} />
      </OnboardingFrame>
    );
  }

  if (step === STEP.about) {
    return (
      <StepFound
        lookup={lookup}
        draft={draft}
        live={live}
        fresh={fresh}
        announce={announce}
        token={token}
        error={error}
        resume={draft.resume}
        jobs={draft.resume?.work_history ?? []}
        resumeBox={usesResume(known) ? resumeCard("about") : null}
        skipped={skippedLookup}
        onSkipLookup={() => {
          setSkippedLookup(true);
          setLookup(draft.rows.length ? "thin" : "nothing");
        }}
        onChange={(rows, name, extras) =>
          patch({ rows, name, ...(extras ? linkAdditions(draft, extras) : {}) })
        }
        onRetry={retryLookup}
        onWrite={(about) => patch({ about })}
        onNext={() => go(STEP.words)}
      />
    );
  }

  if (step === STEP.words && FEATURES.intake && !shortForm && token && !known) {
    return (
      <OnboardingFrame
        step={STEP.words}
        footer={
          <>
            {/* As on every step, a phone has no Back here: the browser's own works. */}
            <Button
              variant="ghost"
              size="lg"
              className="max-sm:hidden"
              onClick={() => go(STEP.about)}
            >
              Back
            </Button>
            <Button
              variant="ghost"
              size="lg"
              className="max-sm:w-full"
              disabled={busy}
              onClick={skipWords}
            >
              Skip this step
            </Button>
          </>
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

  if (step === STEP.words) {
    return (
      <StepTell
        about={draft.about}
        goal={draft.goal}
        rows={draft.rows}
        token={token}
        unreadable={error === "unreadable"}
        error={error && error !== "unreadable" ? error : null}
        busy={busy}
        known={known ? pipelineName(known) : null}
        onForget={forgetLandingPath}
        onSkip={skipWords}
        onChange={(next) => patch(next)}
        onBack={() => go(STEP.about)}
        onNext={() => void readAnswers({ about: draft.about, goal: draft.goal })}
      />
    );
  }

  // A pipeline picked on the home page skipped the pick screen on the way in, so Back skips
  // it too. "Change" on "In your own words" is how that choice is undone.
  const backFromPipeline = () => go(known ? STEP.words : STEP.pick);

  const onPipeline =
    draft.confirmed &&
    draft.journey &&
    draft.journey !== "general" &&
    journeyAvailable(draft.journey);
  if (step === STEP.pick || !onPipeline) {
    return (
      <StepPath
        suggested={suggested}
        preferred={landingPath}
        saved={draft.journey}
        about={draft.about}
        goal={draft.goal}
        intake={ending}
        busy={busy}
        error={error}
        onAddMore={changeAnswers}
        onBack={() => go(STEP.words)}
        onPick={pickPipeline}
      />
    );
  }

  if (draft.journey === "job_seeker" && draft.confirmed) {
    return (
      <StepJob
        fields={draft.confirmed.fields}
        rows={draft.rows}
        home={home}
        ask={ask}
        hasResume={hasResume(draft.resume)}
        resumeCard={resumeCard("job")}
        busy={busy || leaving}
        error={error}
        onFields={setFields}
        onLocation={setLocation}
        onBack={backFromPipeline}
        onFinish={() => void chooseJourney("job_seeker", {})}
      />
    );
  }

  if (draft.journey === "meet_people" && draft.confirmed) {
    return (
      <StepMeet
        intent={meetStart(draft.confirmed.intent ?? {}, landingText, landingPath)}
        offers={offers}
        ask={ask}
        hasResume={hasResume(draft.resume)}
        resumeCard={resumeCard("meet")}
        busy={busy || leaving}
        error={error}
        onIntent={(next) => setIntent(MEET_KEYS, next)}
        onBack={backFromPipeline}
        onFinish={(intent) => void chooseJourney("meet_people", intent)}
      />
    );
  }

  if (draft.journey === "explore" && draft.confirmed) {
    const intent = draft.confirmed.intent ?? {};
    const industry = typeof intent.industry === "string" ? intent.industry : "";
    const suggestion =
      typeof intent.suggested_industry === "string" ? intent.suggested_industry : null;
    return (
      <StepExplore
        industry={industry}
        suggestion={suggestion}
        ask={ask}
        busy={busy || leaving}
        error={error}
        resumeCard={resumeCard("explore")}
        onIndustry={(next) => setIntent(["industry"], next ? { industry: next } : {})}
        onBack={backFromPipeline}
        onFinish={() => void chooseJourney("explore", { industry: industry.trim() })}
      />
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
        <LiveBuild
          target={finding}
          footer={
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-side px-5 py-4 text-sm">
              <p className="text-ink">
                Everything here is saved. Home shows what to do next each day.
              </p>
              <Button size="sm" onClick={openHome}>
                Open Home
              </Button>
            </div>
          }
        />
      </FounderSetupFrame>
    );
  }

  // The newest design opens on one box, so a missing website is asked for only when they say so.
  const answers = product ?? { ...startingProduct(), hasSite: true };
  return (
    <FounderSetupFrame
      saved={kept}
      onBack={busy || setupTarget.current ? undefined : backFromPipeline}
    >
      <StepProduct
        title="What do you sell?"
        ask={ask}
        aside={<WhatYouGet />}
        submit={
          <Button loading={busy} onClick={() => void finishFounder(answers)}>
            Find my customers
          </Button>
        }
        answers={answers}
        errors={checkProduct ? checkAnswers(answers) : {}}
        suggestedSite={rowsByKey.get("website")?.value ?? null}
        offers={customerOffers(answers, offers)}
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
