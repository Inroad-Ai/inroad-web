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
  type ResumeParseResult,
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
import { FEATURES, journeyAvailable } from "@/lib/features";
import { useVisitor } from "@/hooks/useVisitor";
import { clearLandingPath, readLandingPath, readLandingText } from "@/lib/journeys/landing-path";
import { suggestJourney } from "@/lib/journeys/suggest";
import { regionsToSave } from "@/lib/onboarding";
import { confirmAnswers, hasFullName, type ConfirmedAnswers } from "@/lib/onboarding/confirm";
import { resumeStep, STEP, stepFromUrl } from "@/lib/onboarding/steps";
import { customerOffers } from "@/lib/onboarding/customers";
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
import { ResumeCard, type ResumePlace } from "./ResumeCard";
import { StepCheckProduct } from "./StepCheckProduct";
import { StepExplore } from "./StepExplore";
import { StepFound, type LookupState } from "./StepFound";
import { StepHelper } from "./StepHelper";
import { StepIntake } from "./StepIntake";
import { StepJob } from "./StepJob";
import { StepMeet } from "./StepMeet";
import { StepPath, type PathIntent } from "./StepPath";
import { StepProduct } from "./StepProduct";

import { StepReading } from "./StepReading";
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

interface RowsStep {
  target: ProductRef;
  website: string;
  found: ProductSuggestion | null;
  form: ProductForm;
  site: SiteRow[];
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
  // The optional helper step after Meet people. It has no step number of its own.
  const [helper, setHelper] = useState(false);
  // Once the person edits "Where you live now", a guess from their connection never refills it.
  const [homeEdited, setHomeEdited] = useState(false);
  // The API saves facts source by source, so step 1 shows them as they arrive.
  const [live, setLive] = useState(false);
  const [fresh, setFresh] = useState<Record<string, string>>({});
  const [announce, setAnnounce] = useState("");
  // What the person changed on step 1. A later poll never overwrites these.
  const edited = useRef(new Set<string>());
  const draftRef = useRef(draft);
  const started = useRef(false);
  const finishing = useRef(false);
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
        setToken(access);
        setMe(user);
        const stored = readSetupAnswers(user.id);
        if (stored) {
          setProduct(stored);
          setKept(true);
        }
        const typed = readLandingText();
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
      setLive(isLive(restarted));
      setDraft((current) => ({ ...current, sources: restarted.sources }));
      setLookup("loading");
    } catch (caught) {
      // Still running on the server: wait for it again rather than call it a failure.
      if (caught instanceof ApiError && caught.code === "lookup_in_progress") setLookup("loading");
      else setError("We could not start that again. Try in a moment.");
    }
  }, [token]);

  const patch = useCallback(
    (next: Partial<OnboardingDraft>, toStep?: number) => {
      for (const key of editedKeys(draft, next)) edited.current.add(key);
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
      const merged = {
        ...draft,
        about: text.about,
        goal: text.goal,
        name: done.name,
        confirmed: done.confirmed,
        step: Math.max(draft.step, STEP.pick),
      };
      await saveOnboardingDraft(merged, token);
      setDraft(merged);
      go(STEP.pick);
    }, "We could not read that just now. Try again.");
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
    const website =
      websiteFrom(landingText) ?? websiteIn(draft.about) ?? websiteIn(draft.goal) ?? "";
    return {
      ...firstProduct(draft.goal, rowsByKey.get("company")?.value ?? null),
      website,
      hasSite: Boolean(website),
    };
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
        await completeOnboarding({ journey, profile, title: draft.goal, intent }, token);
      } catch (caught) {
        finishing.current = false;
        throw caught;
      }
      if (journey === "meet_people" && FEATURES.helperStep) {
        setHelper(true);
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

  if (helper) {
    return (
      <OnboardingFrame step={STEP.pipeline} optional>
        <StepHelper busy={busy} error={error} onFinish={finishHelper} />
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
        resumeBox={resumeCard("about")}
        onChange={(rows, name, extras) =>
          patch({ rows, name, ...(extras ? linkAdditions(draft, extras) : {}) })
        }
        onRetry={retryLookup}
        onWrite={(about) => patch({ about })}
        onNext={() => go(STEP.words)}
      />
    );
  }

  if (step === STEP.words && FEATURES.intake && !shortForm && token) {
    return (
      <OnboardingFrame
        step={STEP.words}
        footer={
          <Button variant="ghost" onClick={() => go(STEP.about)}>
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
        onChange={(next) => patch(next)}
        onBack={() => go(STEP.about)}
        onNext={() => void readAnswers({ about: draft.about, goal: draft.goal })}
      />
    );
  }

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
        busy={busy}
        error={error}
        onFields={setFields}
        onLocation={setLocation}
        onBack={() => go(STEP.pick)}
        onFinish={() => void chooseJourney("job_seeker", {})}
      />
    );
  }

  if (draft.journey === "meet_people" && draft.confirmed) {
    return (
      <StepMeet
        intent={draft.confirmed.intent ?? {}}
        offers={offers}
        ask={ask}
        hasResume={hasResume(draft.resume)}
        resumeCard={resumeCard("meet")}
        busy={busy}
        error={error}
        onIntent={(next) => setIntent(MEET_KEYS, next)}
        onBack={() => go(STEP.pick)}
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
        busy={busy}
        error={error}
        resumeCard={resumeCard("explore")}
        onIndustry={(next) => setIntent(["industry"], next ? { industry: next } : {})}
        onBack={() => go(STEP.pick)}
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

  // The newest design opens on one box, so a missing website is asked for only when they say so.
  const answers = product ?? { ...startingProduct(), hasSite: true };
  return (
    <FounderSetupFrame
      saved={kept}
      onBack={busy || setupTarget.current ? undefined : () => go(STEP.pick)}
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
