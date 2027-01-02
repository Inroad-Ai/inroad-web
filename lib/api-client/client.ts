/** Typed wrapper around the FastAPI backend. See README.md to regenerate. */

import createClient from "openapi-fetch";

import type {
  Company,
  CompanyDetail,
  CompanyListResponse,
  CompanySort,
  MatchRating,
  MatchRunResult,
  OutreachDraftRunResult,
  OverviewStats,
  Person,
  PersonDetail,
  PersonListResponse,
  PersonOutcome,
  PersonStage,
  PipelineRunOut,
  PipelineStage,
  Workplace,
  RatingReason,
  RatingVerdict,
} from "@/lib/types";
import type {
  ClientPaths,
  GoalOut,
  HelperOut,
  JourneyId,
  OnboardingDraft,
  UnderstandResult,
} from "./pending-paths";
import { capture } from "@/lib/analytics";
import type { HistoryItem, ServerThread } from "@/lib/ask/history";
import type { AskEvent } from "@/lib/ask/live";
import { wrote } from "@/lib/data/live-store";
import type { IntakeTurn } from "@/lib/onboarding/types";
import { announceRefusal } from "@/lib/payment-prompt";
import type { ServerProject } from "@/lib/projects/live";

import type { components, paths } from "./schema";
import { GOAL_HEADER, withSelectedGoal } from "./selected-goal";

export type TokenPair = components["schemas"]["TokenPair"];
export type CurrentUser = components["schemas"]["CurrentUser"];
export type NextStep = components["schemas"]["NextStep"];
export type OverviewInsights = components["schemas"]["OverviewInsights"];
export type RecentlyFunded = components["schemas"]["RecentlyFundedOut"];
export type FundedCompany = components["schemas"]["FundedCompanyOut"];
export type HiringPoint = components["schemas"]["HiringPoint"];
export type SkillDemand = components["schemas"]["SkillDemand"];
export type Profile = components["schemas"]["ProfileOut"];
export type ProfileUpsert = components["schemas"]["ProfileUpsert"];
export type Connection = components["schemas"]["ConnectionOut"];
// Mirrors schemas/connection.py's ConnectionProvider literal - widens on its
// own the next time schema.d.ts is regenerated after a new provider ships.
export type ConnectionProvider =
  paths["/api/connections/{provider}"]["put"]["parameters"]["path"]["provider"];
export type ResumeParseResult = components["schemas"]["ResumeParseResult"];
export type Readiness = components["schemas"]["ReadinessOut"];
export type ReadinessQuestion = components["schemas"]["QuestionOut"];
export type ReadinessAnswers = components["schemas"]["QuestionAnswers"];
export type OutreachDraft = components["schemas"]["OutreachDraftOut"];
export type OutreachChannel = components["schemas"]["OutreachChannel"];
export type GmailDraft = components["schemas"]["GmailDraftOut"];
export type GmailSend = components["schemas"]["GmailSendOut"];
export type UserSettings = components["schemas"]["UserSettingsOut"];
export type FollowUpCadence = components["schemas"]["FollowUpCadence"];
export type SendingMode = components["schemas"]["SendingMode"];
export type UserSettingsUpdate = components["schemas"]["UserSettingsUpdate"];
export type Notification = components["schemas"]["NotificationOut"];
export type NotificationPage = components["schemas"]["NotificationPage"];
export type NotificationAction = components["schemas"]["NotificationAction"];
export type LlmAssignment = components["schemas"]["LLMAssignmentOut"];
/** One provider's choosable models, from GET /api/settings/llm/models. */
export type LlmProviderModels = components["schemas"]["LLMProviderModels"];
export type Learning = components["schemas"]["LearningOut"];
export type LearnedItem = components["schemas"]["LearnedItem"];
/** The two request-scoped features a user may point at their own key. Read
 * off the route's path param, same way as OAuthProvider. */
export type LlmPurpose =
  paths["/api/settings/llm/{purpose}"]["put"]["parameters"]["path"]["purpose"];
/** The providers a user may bring a key for - narrower than
 * ConnectionProvider, which also covers apollo/gmail/hunter. */
export type LlmAssignmentProvider = components["schemas"]["LLMAssignmentUpsert"]["provider"];
/** The providers that connect by redirect rather than a pasted key -
 * narrower than ConnectionProvider, and read off the route the same way. */
export type OAuthProvider =
  paths["/api/connections/{provider}/oauth/start"]["post"]["parameters"]["path"]["provider"];
/** Which page an OAuth connect lands back on. */
export type OAuthReturnTo = NonNullable<
  paths["/api/connections/{provider}/oauth/start"]["post"]["parameters"]["query"]
>["return_to"];
export type WorkHistoryEntry = components["schemas"]["WorkHistoryEntry"];
export type EducationEntry = components["schemas"]["EducationEntry"];
export type ProjectEntry = components["schemas"]["ProjectEntry"];
export type CertificateEntry = components["schemas"]["CertificateEntry"];
export type LanguageEntry = components["schemas"]["LanguageEntry"];
export type CareerArcDocument = components["schemas"]["CareerArcDocument"];
export type CareerArcRole = components["schemas"]["CareerArcRole"];
export type CareerArcStory = components["schemas"]["CareerArcStory"];
export type CareerArcStrength = components["schemas"]["CareerArcStrength"];
export type CareerArcRecognition = components["schemas"]["CareerArcRecognition"];
export type CareerArcParseRun = components["schemas"]["CareerArcParseRun"];
export type CareerArcParseResult = components["schemas"]["CareerArcParseResult"];
export type CareerArcWarning = components["schemas"]["ParseWarning"];

const BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "");

async function apiFetch(
  rawInput: Request | string | URL,
  rawInit?: RequestInit,
): Promise<Response> {
  const [input, init] = withSelectedGoal(rawInput, rawInit);
  const method = init?.method ?? (input instanceof Request ? input.method : "GET");
  const writes = method !== "GET";
  if (writes) wrote();
  try {
    const response = await fetch(input, init);
    if (response.status === 402) {
      const refused = errorEnvelope(
        await response
          .clone()
          .json()
          .catch(() => null),
      );
      announceRefusal(refused?.code, refused?.message);
    }
    return response;
  } catch (caught) {
    // The browser only says "Failed to fetch", which tells a person nothing.
    if (caught instanceof TypeError) throw new ApiError(UNREACHABLE, 0, "unreachable");
    throw caught;
  } finally {
    // Again when it lands: what was read in between may not have it yet.
    if (writes) wrote();
  }
}

const UNREACHABLE = "Could not reach Introlee. Check your connection and try again.";

const client = createClient<ClientPaths>({
  baseUrl: BASE_URL,
  fetch: (request: Request) => apiFetch(request),
});

/** Transport failures and 4xx/5xx. A partial dossier is a 200 and never lands here. */
export class ApiError extends Error {
  readonly status: number;
  /** The backend's machine-readable error code, when it sent one. Callers
   * branch on this rather than matching on message text. */
  readonly code: string | null;
  /** Extra facts the backend sent with the error, such as `can_send_anyway`. */
  readonly details: Record<string, unknown> | null;

  constructor(
    message: string,
    status: number,
    code: string | null = null,
    details: Record<string, unknown> | null = null,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

interface ApiResult<T> {
  data?: T;
  error?: unknown;
  response: Response;
}

function errorEnvelope(
  body: unknown,
): { code?: string; message?: string; details?: Record<string, unknown> | null } | null {
  if (body && typeof body === "object" && "error" in body) {
    const envelope = (
      body as {
        error?: { code?: string; message?: string; details?: Record<string, unknown> | null };
      }
    ).error;
    if (envelope && typeof envelope === "object") return envelope;
  }
  return null;
}

function describeFailure(status: number, body: unknown): string {
  const envelope = errorEnvelope(body);
  if (envelope?.message) return envelope.message;
  if (
    body &&
    typeof body === "object" &&
    typeof (body as { detail?: unknown }).detail === "string"
  ) {
    return (body as { detail: string }).detail;
  }
  if (status === 422) return "That does not look like a usable domain.";
  return `The service returned ${status}.`;
}

/** Every call has the same three outcomes to sort out - an error body, a
 * response that never arrived, and the success case - so they share one
 * unwrapper rather than repeating it per function. */
function unwrap<T>(result: ApiResult<T>, unreachable: string): T {
  const { data, error, response } = result;

  if (error !== undefined) {
    throw new ApiError(
      describeFailure(response.status, error),
      response.status,
      errorEnvelope(error)?.code ?? null,
      errorEnvelope(error)?.details ?? null,
    );
  }
  if (data === undefined) {
    throw new ApiError(unreachable, 0);
  }

  return data;
}

const COMPANIES_UNREACHABLE =
  "Could not reach the companies service. Check that it is running and that this origin is allowed.";
const AUTH_UNREACHABLE = "Could not reach the auth service.";
const PROFILE_UNREACHABLE = "Could not reach the profile service.";
const RESUME_UNREACHABLE = "Could not reach the resume service.";
const CAREER_ARC_UNREACHABLE = "Could not reach the career arc service.";

function authHeaders(accessToken: string): Record<string, string> {
  return { Authorization: `Bearer ${accessToken}` };
}

// --- companies ---

export interface FetchCompaniesParams {
  search?: string;
  stage?: PipelineStage;
  sort?: CompanySort;
  workplace?: Workplace;
  postedWithinDays?: number;
  /** Only jobs saved before this moment, such as before a search began. */
  savedBefore?: string;
  page?: number;
  pageSize?: number;
}

export async function fetchCompanies(
  params: FetchCompaniesParams,
  accessToken: string,
  signal?: AbortSignal,
): Promise<CompanyListResponse> {
  const result = await client.GET("/api/companies", {
    params: {
      query: {
        search: params.search || undefined,
        stage: params.stage,
        sort: params.sort,
        workplace: params.workplace,
        posted_within_days: params.postedWithinDays,
        saved_before: params.savedBefore,
        page: params.page,
        page_size: params.pageSize,
      },
    },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, COMPANIES_UNREACHABLE) as CompanyListResponse;
}

/** Starts research for saved companies, one job each; returns how many started. */
export async function startResearchBatch(
  domains: string[],
  accessToken: string,
  signal?: AbortSignal,
): Promise<{ started: number; skipped?: string[] }> {
  const result = await client.POST("/api/companies/research-batch", {
    body: { domains },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, COMPANIES_UNREACHABLE);
}

/** State of the caller's latest research of a domain; null when there is none. */
export async function fetchResearchStatus(
  domain: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<string | null> {
  const result = await client.GET("/api/companies/research/status", {
    params: { query: { domain } },
    headers: authHeaders(accessToken),
    signal,
  });
  if (result.response.status === 404) return null;
  return unwrap(result, COMPANIES_UNREACHABLE).status;
}

/** The saved row plus its latest dossier and research trail. */
export async function fetchCompany(
  companyId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<CompanyDetail> {
  const result = await client.GET("/api/companies/{company_id}", {
    params: { path: { company_id: companyId } },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, COMPANIES_UNREACHABLE) as CompanyDetail;
}

export type ResearchPhase = "verified" | "gathering" | "creating_brief" | "saving";
export type ResearchSource = "homepage" | "news" | "hiring" | "people";
/** What a running research is doing right now, with a count once done. */
export type ResearchStep = "site" | "jobs" | "facts" | "news" | "people";
export const RESEARCH_STEPS: readonly ResearchStep[] = ["site", "jobs", "facts", "news", "people"];
export type ResearchProgressEvent =
  | { type: "phase"; phase: ResearchPhase }
  | { type: "source"; source: ResearchSource; status: "done" | "failed" | "not_collected" }
  | { type: "step"; step: ResearchStep; status: "running" | "done"; count: number | null };

type ResearchStreamEvent =
  | ResearchProgressEvent
  | { type: "complete"; company_id: string }
  | { type: "error"; message: string; code: string | null };

function parseResearchStreamEvent(data: string): ResearchStreamEvent {
  let payload: unknown;
  try {
    payload = JSON.parse(data);
  } catch {
    throw new ApiError("The research progress response was invalid.", 0);
  }
  if (!payload || typeof payload !== "object") {
    throw new ApiError("The research progress response was invalid.", 0);
  }
  const event = payload as Record<string, unknown>;
  if (event.type === "complete" && typeof event.company_id === "string") {
    return { type: "complete", company_id: event.company_id };
  }
  if (event.type === "error" && typeof event.message === "string") {
    const code = typeof event.code === "string" ? event.code : null;
    return { type: "error", message: event.message, code };
  }
  if (
    event.type === "phase" &&
    (event.phase === "verified" ||
      event.phase === "gathering" ||
      event.phase === "creating_brief" ||
      event.phase === "saving")
  ) {
    return { type: "phase", phase: event.phase };
  }
  if (
    event.type === "source" &&
    (event.source === "homepage" ||
      event.source === "news" ||
      event.source === "hiring" ||
      event.source === "people") &&
    (event.status === "done" || event.status === "failed" || event.status === "not_collected")
  ) {
    return { type: "source", source: event.source, status: event.status };
  }
  if (
    event.type === "step" &&
    RESEARCH_STEPS.includes(event.step as ResearchStep) &&
    (event.status === "running" || event.status === "done")
  ) {
    return {
      type: "step",
      step: event.step as ResearchStep,
      status: event.status,
      count: typeof event.count === "number" ? event.count : null,
    };
  }
  throw new ApiError("The research progress response was invalid.", 0);
}

/** The progress endpoint streams real pipeline transitions and ends only after
 * the company and its research run have been saved. */
export async function streamResearchCompanyDomain(
  domain: string,
  accessToken: string,
  onProgress: (event: ResearchProgressEvent) => void,
  options: { refresh?: boolean; onResumable?: () => void } = {},
): Promise<string> {
  const refresh = options.refresh ? "&refresh=true" : "";
  let response: Response;
  try {
    response = await apiFetch(
      `${BASE_URL}/api/companies/research/stream?domain=${encodeURIComponent(domain.trim())}${refresh}`,
      {
        method: "POST",
        headers: { ...authHeaders(accessToken), Accept: "text/event-stream" },
        cache: "no-store",
      },
    );
  } catch {
    throw new ApiError(COMPANIES_UNREACHABLE, 0);
  }
  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    throw new ApiError(
      describeFailure(response.status, body),
      response.status,
      errorEnvelope(body)?.code,
    );
  }
  if (!response.body) throw new ApiError("Research progress is unavailable.", 0);
  if (response.headers.get("X-Inroad-Research-Resumable") === "1") options.onResumable?.();

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let companyId: string | null = null;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      buffer = buffer.replace(/\r\n/g, "\n");
      let boundary = buffer.indexOf("\n\n");
      while (boundary !== -1) {
        const frame = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);
        const data = frame
          .split("\n")
          .find((line) => line.startsWith("data: "))
          ?.slice(6);
        if (data) {
          const event = parseResearchStreamEvent(data);
          if (event.type === "complete") companyId = event.company_id;
          else if (event.type === "error") {
            announceRefusal(event.code, event.message);
            throw new ApiError(event.message, 500, event.code);
          } else onProgress(event);
        }
        boundary = buffer.indexOf("\n\n");
      }
    }
  } finally {
    reader.releaseLock();
  }
  if (!companyId) throw new ApiError("Research stopped before the brief was saved.", 0);
  return companyId;
}

/** No domain: searches for companies matching the caller's own profile.
 * Returns immediately with a pending run - poll getMatchRun for the
 * result. Reuses an active run instead of starting a second one if one is
 * already in flight. */
export type Widen = "remote" | "older";

/** `widen` loosens this one search; the profile stays as it is. */
export async function startMatchRun(
  accessToken: string,
  widen: Widen[] = [],
  signal?: AbortSignal,
): Promise<PipelineRunOut> {
  const result = await client.POST("/api/companies/match", {
    body: { widen },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, COMPANIES_UNREACHABLE) as PipelineRunOut;
}

export type JobPeopleRun = components["schemas"]["JobPeopleRun"];

/** Looks for someone to write to about one saved job. Pressed twice, it is one search. */
export async function startJobPeopleSearch(
  companyId: string,
  accessToken: string,
): Promise<JobPeopleRun> {
  const result = await client.POST("/api/companies/{company_id}/people/search", {
    params: { path: { company_id: companyId } },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, COMPANIES_UNREACHABLE);
}

/** The latest such search for this job, or null when there was none. */
export async function fetchJobPeopleSearch(
  companyId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<JobPeopleRun | null> {
  const result = await client.GET("/api/companies/{company_id}/people/search", {
    params: { path: { company_id: companyId } },
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, COMPANIES_UNREACHABLE) ?? null;
}

const READINESS_UNREACHABLE = "Could not reach your profile check.";

/** How ready the profile is to search, and the few questions worth asking.
 * A 404 with code job_seeker_readiness_disabled means the feature is off. */
export async function fetchReadiness(
  goalId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<Readiness> {
  const result = await client.GET("/api/goals/{goal_id}/job-seeker/readiness", {
    params: { path: { goal_id: goalId } },
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, READINESS_UNREACHABLE);
}

/** Saves the answers given and returns the new readiness, with new questions. */
export async function answerReadiness(
  goalId: string,
  body: ReadinessAnswers,
  accessToken: string,
): Promise<Readiness> {
  const result = await client.POST("/api/goals/{goal_id}/job-seeker/readiness/answers", {
    params: { path: { goal_id: goalId } },
    body,
    headers: authHeaders(accessToken),
  });
  const readiness = unwrap(result, READINESS_UNREACHABLE);
  capture("profile_updated", accessToken, {});
  return readiness;
}

export async function getLatestMatchRun(
  accessToken: string,
  signal?: AbortSignal,
): Promise<MatchRunResult> {
  const result = await client.GET("/api/companies/match/latest", {
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, COMPANIES_UNREACHABLE) as MatchRunResult;
}

/** The caller's recent match runs, newest first, in the same shape as getMatchRun. */
export async function listMatchRuns(
  accessToken: string,
  limit = 20,
  signal?: AbortSignal,
): Promise<MatchRunResult[]> {
  const result = await client.GET("/api/companies/match", {
    params: { query: { limit } },
    headers: authHeaders(accessToken),
    signal,
  });

  const { items } = unwrap(result, COMPANIES_UNREACHABLE) as { items: MatchRunResult[] };
  return items;
}

export async function getMatchRun(
  runId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<MatchRunResult> {
  const result = await client.GET("/api/companies/match/{run_id}", {
    params: { path: { run_id: runId } },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, COMPANIES_UNREACHABLE) as MatchRunResult;
}

/** Ends a running search; the jobs it has saved stay. */
export async function stopMatchRun(runId: string, accessToken: string): Promise<void> {
  const result = await client.POST("/api/companies/match/{run_id}/stop", {
    params: { path: { run_id: runId } },
    headers: authHeaders(accessToken),
  });

  unwrap(result, COMPANIES_UNREACHABLE);
}

/** Notes only. Stage goes through updateCompanyStage, which the backend
 * treats differently: it also stamps contacted_at. */
export async function updateCompanyNotes(
  companyId: string,
  notes: string | null,
  accessToken: string,
  signal?: AbortSignal,
): Promise<Company> {
  const result = await client.PATCH("/api/companies/{company_id}", {
    params: { path: { company_id: companyId } },
    body: { notes },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, COMPANIES_UNREACHABLE) as Company;
}

/** Render the row this returns: a first move into "contacted" also stamps
 * `contacted_at`, so the response differs from the request by more than stage. */
export async function updateCompanyStage(
  companyId: string,
  stage: PipelineStage,
  accessToken: string,
  signal?: AbortSignal,
): Promise<Company> {
  const result = await client.PATCH("/api/companies/{company_id}/stage", {
    params: { path: { company_id: companyId } },
    body: { stage },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, COMPANIES_UNREACHABLE) as Company;
}

/** Who the user has picked as the outreach target for this company. `null`
 * clears it. Rejects an id that isn't one of this company's own people. */
export async function setPrimaryContact(
  companyId: string,
  personId: string | null,
  accessToken: string,
  signal?: AbortSignal,
): Promise<Company> {
  const result = await client.PATCH("/api/companies/{company_id}/primary-contact", {
    params: { path: { company_id: companyId } },
    body: { person_id: personId },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, COMPANIES_UNREACHABLE) as Company;
}

/** One Hunter search with the user's own key, then who to contact is chosen
 * again. Spends the user's Hunter credits, so only on a click. */
export async function searchMoreContacts(
  companyId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<CompanyDetail> {
  const result = await client.POST("/api/companies/{company_id}/contacts/search", {
    params: { path: { company_id: companyId } },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, COMPANIES_UNREACHABLE) as CompanyDetail;
}

/** Good fit or not for me, on the company (empty roleKey) or one of its
 * fitting roles. Rating it again replaces the earlier verdict. */
export async function rateMatch(
  companyId: string,
  roleKey: string,
  verdict: RatingVerdict,
  reasons: RatingReason[],
  accessToken: string,
): Promise<MatchRating> {
  const result = await client.PUT("/api/companies/{company_id}/ratings", {
    params: { path: { company_id: companyId } },
    body: { role_key: roleKey, verdict, reasons },
    headers: authHeaders(accessToken),
  });

  return unwrap(result, COMPANIES_UNREACHABLE);
}

export async function withdrawRating(
  companyId: string,
  roleKey: string,
  accessToken: string,
): Promise<void> {
  const result = await client.DELETE("/api/companies/{company_id}/ratings", {
    params: { path: { company_id: companyId }, query: { role_key: roleKey } },
    headers: authHeaders(accessToken),
  });

  if (result.response.status !== 204) unwrap(result, COMPANIES_UNREACHABLE);
}

/** The Overview's view of the user's companies: next steps, roles that fit,
 * hiring momentum and skills in demand. */
export async function fetchOverviewInsights(
  accessToken: string,
  signal?: AbortSignal,
): Promise<OverviewInsights> {
  const result = await client.GET("/api/companies/insights", {
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, COMPANIES_UNREACHABLE);
}

/** Companies that raised money in the last year with an open role that fits
 * the user, newest money first. */
export async function fetchRecentlyFunded(
  accessToken: string,
  signal?: AbortSignal,
): Promise<RecentlyFunded> {
  const result = await client.GET("/api/companies/recently-funded", {
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, COMPANIES_UNREACHABLE);
}

/** Aggregates for the Overview page. */
export async function fetchOverviewStats(
  accessToken: string,
  signal?: AbortSignal,
  contactedWindowDays?: number,
): Promise<OverviewStats> {
  const result = await client.GET("/api/companies/overview", {
    params: { query: { contacted_window_days: contactedWindowDays } },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, COMPANIES_UNREACHABLE) as OverviewStats;
}

// --- people ---

const PEOPLE_UNREACHABLE =
  "Could not reach the people service. Check that it is running and that this origin is allowed.";

export interface FetchPeopleParams {
  stage?: PersonStage;
  page?: number;
  pageSize?: number;
}

/** One row per person, across every company - what the contacts board's
 * columns page through. */
export async function fetchPeople(
  params: FetchPeopleParams,
  accessToken: string,
  signal?: AbortSignal,
): Promise<PersonListResponse> {
  const result = await client.GET("/api/people", {
    params: {
      query: { stage: params.stage, page: params.page, page_size: params.pageSize },
    },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, PEOPLE_UNREACHABLE) as PersonListResponse;
}

/** A person's own row plus enough about their company to show context and
 * link back to it. */
export async function fetchPerson(
  personId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<PersonDetail> {
  const result = await client.GET("/api/people/{person_id}", {
    params: { path: { person_id: personId } },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, PEOPLE_UNREACHABLE) as PersonDetail;
}

/** Fills email/linkedin_url from whichever enrichment connector the caller
 * has connected (tried in a fixed priority order server-side) - only ever
 * fills a gap, never overwrites what's already there. Render the row this
 * returns: it may come back unchanged if nothing connected had anything
 * new. `source` on the response is suffixed with whichever provider found
 * it, e.g. "linkedin-search+hunter". */
export async function enrichPerson(
  personId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<Person> {
  const result = await client.POST("/api/people/{person_id}/enrich", {
    params: { path: { person_id: personId } },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, PEOPLE_UNREACHABLE) as Person;
}

/** Marks how reaching this person went: it bounced, they were the wrong
 * person, or they never replied. null clears it. Marking wrong_person makes
 * the server re-pick the company's contacts, so refetch the company after. */
export async function postPersonOutcome(
  personId: string,
  outcome: PersonOutcome | null,
  accessToken: string,
  signal?: AbortSignal,
): Promise<Person> {
  const result = await client.POST("/api/people/{person_id}/outcome", {
    params: { path: { person_id: personId } },
    body: { outcome },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, PEOPLE_UNREACHABLE) as Person;
}

/** A first move into "contacted" also stamps contacted_at, same rule as
 * updateCompanyStage - render the row this returns, not just the stage. */
export async function updatePersonStage(
  personId: string,
  stage: PersonStage,
  accessToken: string,
  signal?: AbortSignal,
): Promise<Person> {
  const result = await client.PATCH("/api/people/{person_id}/stage", {
    params: { path: { person_id: personId } },
    body: { stage },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, PEOPLE_UNREACHABLE) as Person;
}

// --- outreach ---

const OUTREACH_UNREACHABLE = "Could not reach the outreach service.";

/** Both channels or neither: the backend drafts email and LinkedIn in one
 * call and saves them together, so a response with one row means a bug, not
 * a half-finished draft to render. */
export async function fetchOutreachDrafts(
  personId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<OutreachDraft[]> {
  const result = await client.GET("/api/people/{person_id}/outreach", {
    params: { path: { person_id: personId } },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, OUTREACH_UNREACHABLE) as OutreachDraft[];
}

export type EvidencePack = components["schemas"]["EvidencePack"];

/** The facts about a person that a draft to them may use. */
export async function fetchOutreachEvidence(
  personId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<EvidencePack> {
  const result = await client.GET("/api/people/{person_id}/outreach-evidence", {
    params: { path: { person_id: personId } },
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, OUTREACH_UNREACHABLE);
}

export type WaitingDraft = components["schemas"]["WaitingDraft"];

/** Every unsent draft for the current goal, with its person and company. */
export async function fetchReviewQueue(
  accessToken: string,
  signal?: AbortSignal,
): Promise<WaitingDraft[]> {
  const result = await client.GET("/api/review", { headers: authHeaders(accessToken), signal });
  return unwrap(result, OUTREACH_UNREACHABLE).items;
}

export type BatchApproveResult = components["schemas"]["BatchApproveOut"];

/** Schedules the saved email of each person for one step (0 the first message), spread out so
 * they do not leave in a burst. People the send guard refuses come back in `skipped`. */
export async function approveBatch(
  personIds: string[],
  sequenceIndex: number,
  accessToken: string,
): Promise<BatchApproveResult> {
  const result = await client.POST("/api/outreach/approve-batch", {
    body: { person_ids: personIds, sequence_index: sequenceIndex },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, OUTREACH_UNREACHABLE);
}

/** Queues a draft and returns its run (the one already in flight, if any);
 * poll getOutreachDraftRun for the drafts. Once it completes it replaces
 * whatever was at this sequence position, saved edits included.
 * sequenceIndex 0 is the initial message; higher is a follow-up. */
export async function startOutreachDraftRun(
  personId: string,
  sequenceIndex: number,
  accessToken: string,
  signal?: AbortSignal,
): Promise<PipelineRunOut> {
  const result = await client.POST("/api/people/{person_id}/outreach/{sequence_index}", {
    params: { path: { person_id: personId, sequence_index: sequenceIndex } },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, OUTREACH_UNREACHABLE) as PipelineRunOut;
}

export async function getOutreachDraftRun(
  personId: string,
  runId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<OutreachDraftRunResult> {
  const result = await client.GET("/api/people/{person_id}/outreach/runs/{run_id}", {
    params: { path: { person_id: personId, run_id: runId } },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, OUTREACH_UNREACHABLE) as OutreachDraftRunResult;
}

/** Draft runs still pending or running for this person, newest first, so a
 * page opened mid-draft can keep following one. */
export async function fetchActiveOutreachDraftRuns(
  personId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<OutreachDraftRunResult[]> {
  const result = await client.GET("/api/people/{person_id}/outreach/runs", {
    params: { path: { person_id: personId } },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, OUTREACH_UNREACHABLE) as OutreachDraftRunResult[];
}

export async function saveOutreachDraft(
  personId: string,
  channel: OutreachChannel,
  sequenceIndex: number,
  draft: { subject: string | null; body: string },
  accessToken: string,
  signal?: AbortSignal,
): Promise<OutreachDraft> {
  const result = await client.PATCH("/api/people/{person_id}/outreach/{channel}/{sequence_index}", {
    params: { path: { person_id: personId, channel, sequence_index: sequenceIndex } },
    body: draft,
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, OUTREACH_UNREACHABLE) as OutreachDraft;
}

/** Puts the saved email draft into the sender's own Gmail Drafts, addressed
 * to the person. Never sends, and never moves the contact's stage. Throws
 * ApiError with code "gmail_not_connected" when there's no connection yet -
 * the caller points at /integrations rather than showing the raw message. */
export async function createGmailDraft(
  personId: string,
  sequenceIndex: number,
  accessToken: string,
  signal?: AbortSignal,
): Promise<GmailDraft> {
  const result = await client.POST(
    "/api/people/{person_id}/outreach/gmail-draft/{sequence_index}",
    {
      params: { path: { person_id: personId, sequence_index: sequenceIndex } },
      headers: authHeaders(accessToken),
      signal,
    },
  );

  return unwrap(result, OUTREACH_UNREACHABLE) as GmailDraft;
}

/** Sends the saved email draft as the user, from their own Gmail. There is
 * no unsend: Gmail's own is a delay in its web client, not a server
 * feature, so the caller confirms before calling this. */
export async function sendOutreachEmail(
  personId: string,
  sequenceIndex: number,
  accessToken: string,
  signal?: AbortSignal,
  allowRisky = false,
  /** The goal the send was made in, when the person may have switched since. */
  goalId?: string | null,
): Promise<GmailSend> {
  const result = await client.POST("/api/people/{person_id}/outreach/send/{sequence_index}", {
    params: {
      path: { person_id: personId, sequence_index: sequenceIndex },
      query: allowRisky ? { allow_risky: true } : undefined,
    },
    headers: { ...authHeaders(accessToken), ...(goalId ? { [GOAL_HEADER]: goalId } : {}) },
    signal,
  });

  return unwrap(result, OUTREACH_UNREACHABLE) as GmailSend;
}

export type Mailbox = components["schemas"]["MailboxOut"];
export type ScheduledSend = components["schemas"]["ScheduledEmail"];

/** The Gmail account email goes out from. */
export async function fetchMailbox(accessToken: string, signal?: AbortSignal): Promise<Mailbox> {
  const result = await client.GET("/api/connections/gmail/mailbox", {
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, OUTREACH_UNREACHABLE);
}

/** Every email waiting to go out, across goals, soonest first. */
export async function fetchScheduledSends(
  accessToken: string,
  signal?: AbortSignal,
): Promise<ScheduledSend[]> {
  const result = await client.GET("/api/outreach/scheduled", {
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, OUTREACH_UNREACHABLE).items;
}

export async function cancelScheduledSend(draftId: string, accessToken: string): Promise<void> {
  const result = await client.DELETE("/api/outreach/scheduled/{draft_id}", {
    params: { path: { draft_id: draftId } },
    headers: authHeaders(accessToken),
  });
  if (result.response.status !== 204) unwrap(result, OUTREACH_UNREACHABLE);
}

/** Sends the saved email draft at `sendAt`; an edit or redraft takes it back. */
export async function scheduleOutreachEmail(
  personId: string,
  sequenceIndex: number,
  sendAt: Date,
  accessToken: string,
): Promise<OutreachDraft> {
  const result = await client.POST(
    "/api/people/{person_id}/outreach/send/{sequence_index}/schedule",
    {
      params: { path: { person_id: personId, sequence_index: sequenceIndex } },
      body: { send_at: sendAt.toISOString() },
      headers: authHeaders(accessToken),
    },
  );
  return unwrap(result, OUTREACH_UNREACHABLE) as OutreachDraft;
}

export async function cancelScheduledEmail(
  personId: string,
  sequenceIndex: number,
  accessToken: string,
): Promise<void> {
  const result = await client.DELETE(
    "/api/people/{person_id}/outreach/send/{sequence_index}/schedule",
    {
      params: { path: { person_id: personId, sequence_index: sequenceIndex } },
      headers: authHeaders(accessToken),
    },
  );
  unwrap(result, OUTREACH_UNREACHABLE);
}

/** Tailoring written by inroad-agents for one role: how the resume meets it,
 * and edits to the resume's own lines. */
export interface Tailoring {
  job_id: string;
  status: "running" | "done" | "failed";
  error?: string;
  steps?: JobStep[];
  result?: {
    role: string;
    roles: string[];
    url: string | null;
    requirements: { req: string; you: "Strong" | "Some" | "Missing"; evidence: string }[];
    changes: { where: string; before: string; after: string }[];
  };
}

export async function startTailoring(
  companyId: string,
  role: string | null,
  accessToken: string,
): Promise<Tailoring> {
  const result = await client.POST("/api/companies/{company_id}/tailor", {
    params: { path: { company_id: companyId } },
    body: { role },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, OUTREACH_UNREACHABLE) as Tailoring;
}

export async function readTailoring(jobId: string, accessToken: string): Promise<Tailoring> {
  const result = await client.GET("/api/tailor/{job_id}", {
    params: { path: { job_id: jobId } },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, OUTREACH_UNREACHABLE) as Tailoring;
}

/** A founder goal's market brief, written by inroad-agents' Market Mapper. */
export interface FounderBrief {
  searched: boolean;
  product: string | null;
  market: {
    segments: { name: string; count: number }[];
    problems: { problem: string; quote: string; url: string }[];
    movement: {
      company: string;
      text: string;
      amount_usd: number | null;
      date: string | null;
      url: string | null;
    }[];
    read: string;
  };
  /** `url` is the page on the founder's own site that says so; null when they typed it in. */
  partners: {
    name: string;
    domain: string;
    why: string;
    quote?: string | null;
    url?: string | null;
  }[];
  gtm: { channels: { name: string; count: number }[]; topics: string[]; first_test: string };
  people: {
    buyers: { name: string; title: string | null; company: string; domain: string | null }[];
    investors: { name: string; portfolio_url: string | null; backs: string[] }[];
  };
}

/** One step of a background job, as the job reports it. */
export interface JobStep {
  label: string;
  state: "running" | "done" | "failed";
  detail: string | null;
}

export interface FounderBriefJob {
  job_id?: string;
  status: "running" | "done" | "failed";
  result?: FounderBrief;
  steps?: JobStep[];
}

/** With a product id, the brief is about that product from now on. */
export async function startFounderBrief(
  accessToken: string,
  productId?: string,
): Promise<FounderBriefJob> {
  const result = await client.POST("/api/founder-brief", {
    params: { query: productId ? { product_id: productId } : {} },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, OUTREACH_UNREACHABLE) as FounderBriefJob;
}

export async function readFounderBrief(
  jobId: string,
  accessToken: string,
): Promise<FounderBriefJob> {
  const result = await client.GET("/api/founder-brief/{job_id}", {
    params: { path: { job_id: jobId } },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, OUTREACH_UNREACHABLE) as FounderBriefJob;
}

/** The selected goal's latest brief, or null when none was made yet. */
export async function latestFounderBrief(accessToken: string): Promise<FounderBriefJob | null> {
  const result = await client.GET("/api/founder-brief/latest", {
    headers: authHeaders(accessToken),
  });
  try {
    return unwrap(result, OUTREACH_UNREACHABLE) as FounderBriefJob;
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

/** An industry as inroad-agents' Industry Mapper reads it from our own data. */
export interface IndustryMap {
  industry: string;
  companies: {
    name: string;
    domain: string;
    industry: string | null;
    country: string | null;
    open_jobs: number;
  }[];
  sub_areas: { name: string; count: number }[];
  roles: { title: string; count: number }[];
  hiring: { title: string; company: string; url: string | null; locations: string[] }[];
  movement: {
    company: string;
    text: string;
    amount_usd: number | null;
    date: string | null;
  }[];
  investors: { name: string; portfolio_url: string | null; backs: string[] }[];
  primer: string;
}

export interface IndustryJob {
  job_id?: string;
  status: "running" | "done" | "failed";
  result?: IndustryMap;
}

export async function startIndustry(industry: string, accessToken: string): Promise<IndustryJob> {
  const result = await client.POST("/api/industries", {
    body: { industry },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, OUTREACH_UNREACHABLE) as IndustryJob;
}

export async function readIndustry(jobId: string, accessToken: string): Promise<IndustryJob> {
  const result = await client.GET("/api/industries/{job_id}", {
    params: { path: { job_id: jobId } },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, OUTREACH_UNREACHABLE) as IndustryJob;
}

/** Which path fits a sentence about what someone wants, recommended by inroad-agents. */
export interface JourneyRecommendation {
  journey: "job_seeker" | "founder" | "explore" | "meet_people" | "general" | null;
  clear: boolean;
  reason: string;
  /** A short name for a path we have no page for: "Freelance clients". */
  label?: string;
  /** What they already said, so they type less. */
  details?: { who?: string; where?: string; industry?: string; roles?: string[] };
}

export async function recommendJourney(
  answers: { goal: string; about?: string },
  accessToken: string,
): Promise<JourneyRecommendation> {
  const result = await client.POST("/api/journey-recommendation", {
    body: { goal: answers.goal, about: answers.about ?? "" },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, OUTREACH_UNREACHABLE) as JourneyRecommendation;
}

// --- research on a goal agents works alone (explore and general) ---

export type GoalResearch = components["schemas"]["ResearchOut"];

export type GoalWork = components["schemas"]["WorkOut"];
export type WorkItem = components["schemas"]["WorkItem"];

/** What a goal has running, and the last five things it finished. */
export async function fetchGoalWork(
  goalId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<GoalWork> {
  const result = await client.GET("/api/goals/{goal_id}/work", {
    params: { path: { goal_id: goalId } },
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, OUTREACH_UNREACHABLE);
}

export type WorkHistory = components["schemas"]["WorkHistoryOut"];
export type WorkHistoryItem = components["schemas"]["WorkHistoryItem"];
export type WorkStats = components["schemas"]["WorkStats"];

export interface WorkHistoryQuery {
  days: number;
  /** Minutes ahead of UTC, so a day is the person's own. */
  utcOffset: number;
  q?: string;
  kind?: WorkItem["kind"];
  outcome?: "completed" | "failed";
  fromDay?: string;
  toDay?: string;
  limit: number;
  offset: number;
}

/** What a goal's searches did over a period: each run that ended, and the totals. */
export async function fetchWorkHistory(
  goalId: string,
  { utcOffset, fromDay, toDay, ...query }: WorkHistoryQuery,
  accessToken: string,
  signal?: AbortSignal,
): Promise<WorkHistory> {
  const result = await client.GET("/api/goals/{goal_id}/work/history", {
    params: {
      path: { goal_id: goalId },
      query: { ...query, utc_offset: utcOffset, from_day: fromDay, to_day: toDay },
    },
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, OUTREACH_UNREACHABLE);
}

export type UsageItem = components["schemas"]["UsageItem"];

/** How much of each limit is used. Reading it uses none. */
export async function fetchUsage(accessToken: string, signal?: AbortSignal): Promise<UsageItem[]> {
  const result = await client.GET("/api/settings/usage", {
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, OUTREACH_UNREACHABLE).items;
}

export async function fetchGoalResearch(
  goalId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<GoalResearch> {
  const result = await client.GET("/api/goals/{goal_id}/research", {
    params: { path: { goal_id: goalId } },
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, OUTREACH_UNREACHABLE);
}

/** `suggestion` is the position of a next step shown; null runs the research again. */
export async function runGoalResearch(
  goalId: string,
  suggestion: number | null,
  accessToken: string,
  label: string | null = null,
): Promise<void> {
  const result = await client.POST("/api/goals/{goal_id}/research", {
    params: { path: { goal_id: goalId } },
    body: { suggestion, label },
    headers: authHeaders(accessToken),
  });
  unwrap(result, OUTREACH_UNREACHABLE);
}

// --- settings ---

const SETTINGS_UNREACHABLE = "Could not reach the settings service.";

/** Always returns a row, even for an account that never saved one - the
 * backend reads that as the defaults rather than a 404. */
export async function fetchSettings(
  accessToken: string,
  signal?: AbortSignal,
): Promise<UserSettings> {
  const result = await client.GET("/api/settings", {
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, SETTINGS_UNREACHABLE);
}

/** Only the fields given change. */
export async function updateSettings(
  changes: UserSettingsUpdate,
  accessToken: string,
  signal?: AbortSignal,
): Promise<UserSettings> {
  const result = await client.PUT("/api/settings", {
    body: changes,
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, SETTINGS_UNREACHABLE);
}

/** What Introlee has learned from the user's ratings. */
export async function fetchLearning(accessToken: string, signal?: AbortSignal): Promise<Learning> {
  const result = await client.GET("/api/settings/learning", {
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, SETTINGS_UNREACHABLE);
}

/** Forgets every rating and everything learned from them. */
export async function resetLearning(accessToken: string): Promise<Learning> {
  const result = await client.DELETE("/api/settings/learning", {
    headers: authHeaders(accessToken),
  });

  return unwrap(result, SETTINGS_UNREACHABLE);
}

// --- notifications ---

const NOTIFICATIONS_UNREACHABLE = "Could not reach the notifications service.";

/** Newest first; pass `nextCursor` back for the next, older page. */
export async function fetchNotifications(
  cursor: string | null,
  accessToken: string,
  signal?: AbortSignal,
): Promise<NotificationPage> {
  const result = await client.GET("/api/notifications", {
    params: { query: cursor ? { cursor } : {} },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, NOTIFICATIONS_UNREACHABLE);
}

export async function fetchUnreadNotificationCount(
  accessToken: string,
  signal?: AbortSignal,
): Promise<number> {
  const result = await client.GET("/api/notifications/unread-count", {
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, NOTIFICATIONS_UNREACHABLE).unread_count;
}

export async function markNotificationsSeen(accessToken: string): Promise<number> {
  const result = await client.POST("/api/notifications/seen", {
    headers: authHeaders(accessToken),
  });

  return unwrap(result, NOTIFICATIONS_UNREACHABLE).unread_count;
}

export async function recordNotificationAction(
  notificationId: string,
  action: NotificationAction,
  accessToken: string,
): Promise<void> {
  const result = await client.POST("/api/notifications/{notification_id}/actions", {
    params: { path: { notification_id: notificationId } },
    body: { action },
    headers: authHeaders(accessToken),
  });

  if (result.response.status !== 204) unwrap(result, NOTIFICATIONS_UNREACHABLE);
}

// --- llm assignments: which feature uses a user's own provider key ---

/** Returns one row per purpose the user has pointed at their own key. A
 * purpose that's absent means the platform default is in use. No key or any
 * part of one is ever on these rows - keys are write-only, stored through
 * the connections routes. */
export async function fetchLlmAssignments(
  accessToken: string,
  signal?: AbortSignal,
): Promise<LlmAssignment[]> {
  const result = await client.GET("/api/settings/llm", {
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, SETTINGS_UNREACHABLE);
}

/** The models a user may pick for each provider. Only models Introlee runs and
 * that still work; the dropdown shows nothing else. */
export async function fetchLlmModels(
  accessToken: string,
  signal?: AbortSignal,
): Promise<LlmProviderModels[]> {
  const result = await client.GET("/api/settings/llm/models", {
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, SETTINGS_UNREACHABLE).providers;
}

/** Points one purpose at a connected provider and model; no model means the
 * one Introlee runs on that provider. A 422 with code "provider_not_connected"
 * means the user must save that provider's key first. */
export async function setLlmAssignment(
  purpose: LlmPurpose,
  provider: LlmAssignmentProvider,
  model: string | null,
  accessToken: string,
  signal?: AbortSignal,
): Promise<LlmAssignment> {
  const result = await client.PUT("/api/settings/llm/{purpose}", {
    params: { path: { purpose } },
    body: { provider, model },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, SETTINGS_UNREACHABLE);
}

/** Drops the assignment so the purpose falls back to the platform default. */
export async function clearLlmAssignment(
  purpose: LlmPurpose,
  accessToken: string,
  signal?: AbortSignal,
): Promise<void> {
  const result = await client.DELETE("/api/settings/llm/{purpose}", {
    params: { path: { purpose } },
    headers: authHeaders(accessToken),
    signal,
  });

  if (result.response.status !== 204) unwrap(result, SETTINGS_UNREACHABLE);
}

// --- auth ---

// --- email and password auth ---

/** No session comes back: the account isn't usable until the emailed
 * confirmation link is clicked. */
export async function signup(email: string, password: string): Promise<string> {
  const result = await client.POST("/api/auth/signup", { body: { email, password } });

  const { detail } = unwrap(result, AUTH_UNREACHABLE);
  // The API does not say whose account this is until the email is confirmed.
  capture("signed_up", null, { method: "password" });
  return detail;
}

export async function login(email: string, password: string): Promise<TokenPair> {
  const result = await client.POST("/api/auth/login", { body: { email, password } });

  const tokens = unwrap(result, AUTH_UNREACHABLE);
  capture("logged_in", tokens.access_token, { method: "password" });
  return tokens;
}

/** Signs the user in as well as confirming the address: they just proved
 * they own the inbox. */
export async function verifyEmail(token: string): Promise<TokenPair> {
  const result = await client.POST("/api/auth/verify-email", { body: { token } });

  const tokens = unwrap(result, AUTH_UNREACHABLE);
  capture("email_verified", tokens.access_token, { method: "password" });
  return tokens;
}

export async function resendVerification(email: string): Promise<string> {
  const result = await client.POST("/api/auth/resend-verification", { body: { email } });

  return unwrap(result, AUTH_UNREACHABLE).detail;
}

/** Succeeds whether or not the address is registered, so the response can't
 * be used to test which addresses have accounts. */
export async function forgotPassword(email: string): Promise<string> {
  const result = await client.POST("/api/auth/forgot-password", { body: { email } });

  return unwrap(result, AUTH_UNREACHABLE).detail;
}

/** Hands back a session: reaching the emailed link already proved the
 * account is theirs. Every session that existed before the reset is
 * revoked, this one included, so it is issued after that sweep. */
export async function resetPassword(token: string, password: string): Promise<TokenPair> {
  const result = await client.POST("/api/auth/reset-password", { body: { token, password } });

  return unwrap(result, AUTH_UNREACHABLE);
}

/** Full page navigation, not fetch: the backend redirects to Google, and a
 * cross-origin redirect can't be followed by an XHR. */
export function googleSignInUrl(): string {
  return `${BASE_URL}/api/auth/google/start`;
}

/** Sets the first password of a Google-only account (no current one), or
 * changes it. Every other session is signed out; the pair returned keeps
 * this one. */
export async function changePassword(
  currentPassword: string | null,
  newPassword: string,
  accessToken: string,
): Promise<TokenPair> {
  const result = await client.POST("/api/auth/password", {
    body: { current_password: currentPassword, new_password: newPassword },
    headers: authHeaders(accessToken),
  });

  return unwrap(result, AUTH_UNREACHABLE);
}

/** Removes the account and everything held for it. Cannot be undone. */
export async function deleteAccount(
  email: string,
  password: string | null,
  accessToken: string,
): Promise<void> {
  const result = await client.POST("/api/auth/delete-account", {
    body: { email, password },
    headers: authHeaders(accessToken),
  });
  unwrap(result, AUTH_UNREACHABLE);
  capture("account_deleted", null, {});
}

/** Throws on an invalid/expired/revoked refresh token; callers treat that
 * as "sign the user out locally," not a retryable failure. */
export async function refreshNative(refreshToken: string): Promise<string> {
  const result = await client.POST("/api/auth/refresh", {
    body: { refresh_token: refreshToken },
  });

  return unwrap(result, AUTH_UNREACHABLE).access_token;
}

/** Best-effort: the caller clears local state regardless of whether this
 * succeeds, so a network error here shouldn't stop sign-out. */
export async function logoutNative(refreshToken: string): Promise<void> {
  await client.POST("/api/auth/logout", { body: { refresh_token: refreshToken } });
}

// --- onboarding, goals, helpers ---

const ONBOARDING_UNREACHABLE = "Could not reach the setup service.";

/** A 422 with code "unreadable" means the answer could not be read. */
export async function understandOnboarding(
  about: string,
  goal: string,
  accessToken: string,
): Promise<UnderstandResult> {
  const result = await client.POST("/api/onboarding/understand", {
    body: { about, goal },
    headers: authHeaders(accessToken),
  });

  return unwrap(result, ONBOARDING_UNREACHABLE);
}

/** One answer in the short onboarding conversation. `fallback` in the reply means the
 * server wants the two fixed questions instead; it is never an error. */
export async function intakeTurn(
  body: components["schemas"]["IntakeTurnIn"],
  accessToken: string,
): Promise<IntakeTurn> {
  const result = await client.POST("/api/onboarding/intake/turn", {
    body,
    headers: authHeaders(accessToken),
  });

  return unwrap(result, ONBOARDING_UNREACHABLE);
}

/** Null when nothing has been started or the lookup data has expired. While
 * `lookup_status` is "pending" the lookup is still running: poll again. */
export async function fetchOnboardingDraft(accessToken: string): Promise<OnboardingDraft | null> {
  const result = await client.GET("/api/onboarding/draft", { headers: authHeaders(accessToken) });

  return unwrap(result, ONBOARDING_UNREACHABLE);
}

export async function saveOnboardingDraft(
  draft: OnboardingDraft,
  accessToken: string,
): Promise<OnboardingDraft> {
  const result = await client.PUT("/api/onboarding/draft", {
    body: {
      step: draft.step,
      name: draft.name,
      rows: draft.rows.map(({ key, value }) => ({ key, value })),
      about: draft.about,
      goal: draft.goal,
      journey: draft.journey,
      confirmed: draft.confirmed ?? null,
      // Null keeps the stored resume; a resume with every list empty removes it.
      resume: draft.resume ?? null,
    },
    headers: authHeaders(accessToken),
  });

  return unwrap(result, ONBOARDING_UNREACHABLE);
}

export type OnboardingComplete = components["schemas"]["OnboardingCompleteOut"];

/** Finishes onboarding in one call: profile, goal and the first search. Safe to send twice. */
export async function completeOnboarding(
  body: {
    journey: JourneyId;
    profile: ProfileUpsert;
    title: string;
    intent: Record<string, unknown>;
  },
  accessToken: string,
): Promise<OnboardingComplete> {
  const result = await client.POST("/api/onboarding/complete", {
    body: { ...body, title: body.title.trim().slice(0, GOAL_TITLE_MAX) },
    headers: authHeaders(accessToken),
  });

  return unwrap(result, ONBOARDING_UNREACHABLE);
}

/** A 409 with code "lookup_in_progress" means it is already running. */
export async function retryOnboardingLookup(accessToken: string): Promise<OnboardingDraft> {
  const result = await client.POST("/api/onboarding/lookup/retry", {
    headers: authHeaders(accessToken),
  });

  return unwrap(result, ONBOARDING_UNREACHABLE);
}

export type LinkRead = components["schemas"]["LinkReadOut"];

export type SuggestRequest = components["schemas"]["SuggestIn"];
export type SuggestedAnswer = components["schemas"]["Suggestion"];

/** Up to 4 answers to offer under a setup question. Empty when the model is off or slow;
 * a 429 or any other failure is an ApiError, and the screen shows its fixed ones. */
export async function suggestOnboarding(
  body: SuggestRequest,
  accessToken: string,
  signal?: AbortSignal,
): Promise<SuggestedAnswer[]> {
  const result = await client.POST("/api/onboarding/suggest", {
    body,
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, ONBOARDING_UNREACHABLE).items;
}

/** Facts from a link the person pasted. LinkedIn and other social links come
 * back empty on purpose: they are kept as links and never read. */
export async function readOnboardingLink(url: string, accessToken: string): Promise<LinkRead> {
  const result = await client.POST("/api/onboarding/lookup/link", {
    body: { url },
    headers: authHeaders(accessToken),
  });

  return unwrap(result, ONBOARDING_UNREACHABLE);
}

const GOAL_TITLE_MAX = 120;
const DEFAULT_GOAL_TITLE = "Find my next role";

/** The first active goal, or an empty one before any is saved. */
export async function fetchGoal(accessToken: string): Promise<GoalOut> {
  const result = await client.GET("/api/goals", { headers: authHeaders(accessToken) });
  const goal = unwrap(result, ONBOARDING_UNREACHABLE).items.find((g) => g.status === "active");

  return goal
    ? { text: goal.title, journey: goal.journey as GoalOut["journey"] }
    : { text: null, journey: null };
}

/** Renames the person's goal for this journey, or creates it. A journey the
 * API does not run yet answers 422 `unknown_journey`. */
export async function saveGoal(goal: GoalOut, accessToken: string): Promise<GoalOut> {
  const journey = goal.journey;
  if (!journey) throw new ApiError("A goal needs a journey.", 422, "invalid_goal");
  const title = (goal.text ?? "").trim().slice(0, GOAL_TITLE_MAX) || DEFAULT_GOAL_TITLE;
  const headers = authHeaders(accessToken);

  const listed = unwrap(await client.GET("/api/goals", { headers }), ONBOARDING_UNREACHABLE);
  const existing = listed.items.find((g) => g.journey === journey && g.status === "active");
  const saved = existing
    ? await client.PATCH("/api/goals/{goal_id}", {
        params: { path: { goal_id: existing.id } },
        body: { title },
        headers,
      })
    : await client.POST("/api/goals", { body: { journey, title }, headers });

  unwrap(saved, ONBOARDING_UNREACHABLE);
  if (!existing) capture("goal_created", accessToken, { journey });
  return { text: title, journey };
}

export async function fetchHelper(accessToken: string): Promise<HelperOut | null> {
  const result = await client.GET("/api/helpers/me", { headers: authHeaders(accessToken) });

  return result.response.status === 200
    ? (result.data ?? null)
    : unwrap(result, ONBOARDING_UNREACHABLE);
}

export async function saveHelper(helper: HelperOut, accessToken: string): Promise<HelperOut> {
  const result = await client.PUT("/api/helpers/me", {
    body: helper,
    headers: authHeaders(accessToken),
  });

  return unwrap(result, ONBOARDING_UNREACHABLE);
}
/** The signed-in account. The token says whose, so there's no id to pass. */
export async function fetchMe(accessToken: string, signal?: AbortSignal): Promise<CurrentUser> {
  const result = await client.GET("/api/auth/me", {
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, AUTH_UNREACHABLE);
}

// --- profile ---

/** Null, not a throw, when there's no profile yet: callers route on it
 * rather than treating it as an error. */
export async function fetchProfile(
  accessToken: string,
  signal?: AbortSignal,
): Promise<Profile | null> {
  const result = await client.GET("/api/profile", {
    headers: authHeaders(accessToken),
    signal,
  });

  if (result.response.status === 404) return null;

  return unwrap(result, PROFILE_UNREACHABLE);
}

/** Parses and returns; nothing is saved and the file is never stored. What
 * the user confirms afterwards goes through saveProfile like any other edit. */
export async function parseResume(
  file: File,
  accessToken: string,
  signal?: AbortSignal,
): Promise<ResumeParseResult> {
  const result = await client.POST("/api/resume/parse", {
    // The generated body type calls `file` a string, which is how
    // openapi-typescript renders a binary part. FormData is what actually
    // goes on the wire, so the serializer is the real contract here.
    body: { file: file as unknown as string },
    bodySerializer(body: { file: unknown }) {
      const form = new FormData();
      form.append("file", body.file as Blob);
      return form;
    },
    headers: authHeaders(accessToken),
    signal,
  });

  const parsed = unwrap(result, RESUME_UNREACHABLE);
  capture("resume_uploaded", accessToken, {});
  return parsed;
}

/** Upsert: creates from onboarding, rewrites from settings. Whose row it is
 * comes from the token, never the body. */
export async function saveProfile(
  profile: ProfileUpsert,
  accessToken: string,
  signal?: AbortSignal,
): Promise<Profile> {
  const result = await client.PUT("/api/profile", {
    body: profile,
    headers: authHeaders(accessToken),
    signal,
  });

  const saved = unwrap(result, PROFILE_UNREACHABLE);
  capture("profile_updated", accessToken, {});
  return saved;
}

// --- career arc ---

/** Starts reading a file. The read runs in the background: poll the run id
 * with fetchCareerArcParseRun. */
export async function parseCareerArc(
  file: File,
  accessToken: string,
  signal?: AbortSignal,
): Promise<string> {
  const result = await client.POST("/api/career-arc/parse", {
    // Same multipart workaround as parseResume.
    body: { file: file as unknown as string },
    bodySerializer(body: { file: unknown }) {
      const form = new FormData();
      form.append("file", body.file as Blob);
      return form;
    },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, CAREER_ARC_UNREACHABLE).run_id;
}

export async function fetchCareerArcParseRun(
  runId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<CareerArcParseRun> {
  const result = await client.GET("/api/career-arc/parse/{run_id}", {
    params: { path: { run_id: runId } },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, CAREER_ARC_UNREACHABLE);
}

/** Null when the user has a profile but no career arc yet. */
export async function fetchCareerArc(
  accessToken: string,
  signal?: AbortSignal,
): Promise<CareerArcDocument | null> {
  const result = await client.GET("/api/career-arc", {
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, CAREER_ARC_UNREACHABLE);
}

/** Replaces the whole saved document. */
export async function saveCareerArc(
  document: CareerArcDocument,
  accessToken: string,
  signal?: AbortSignal,
): Promise<CareerArcDocument> {
  const result = await client.PUT("/api/career-arc", {
    body: document,
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, CAREER_ARC_UNREACHABLE);
}

// --- connections ---

const CONNECTIONS_UNREACHABLE = "Could not reach the connections service.";

/** Every provider the caller has ever saved a key for. Empty on first visit. */
export async function fetchConnections(
  accessToken: string,
  signal?: AbortSignal,
): Promise<Connection[]> {
  const result = await client.GET("/api/connections", {
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, CONNECTIONS_UNREACHABLE);
}

/** Validates the key against the provider before saving - a rejected key
 * comes back as a 422 with code "connection_invalid", nothing is persisted. */
export async function saveConnection(
  provider: ConnectionProvider,
  apiKey: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<Connection> {
  const result = await client.PUT("/api/connections/{provider}", {
    params: { path: { provider } },
    body: { api_key: apiKey },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, CONNECTIONS_UNREACHABLE);
}

export async function deleteConnection(
  provider: ConnectionProvider,
  accessToken: string,
  signal?: AbortSignal,
): Promise<void> {
  const result = await client.DELETE("/api/connections/{provider}", {
    params: { path: { provider } },
    headers: authHeaders(accessToken),
    signal,
  });

  if (result.response.status !== 204) unwrap(result, CONNECTIONS_UNREACHABLE);
}

/** Returns the URL to send the browser to - a full page navigation, not a
 * fetch: a provider's own login redirect can't be followed by an XHR, same
 * reasoning as googleSignInUrl. The caller does `window.location.href = ...`. */
export async function startOAuth(
  provider: OAuthProvider,
  accessToken: string,
  returnTo: OAuthReturnTo = "integrations",
  signal?: AbortSignal,
): Promise<string> {
  const result = await client.POST("/api/connections/{provider}/oauth/start", {
    params: { path: { provider }, query: { return_to: returnTo } },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, CONNECTIONS_UNREACHABLE).authorize_url;
}

/** Finishes a connect the provider approved. The API refuses unless this user
 * is the one who started it. */
export async function completeOAuth(
  provider: OAuthProvider,
  code: string,
  state: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<Connection> {
  const result = await client.POST("/api/connections/{provider}/oauth/complete", {
    params: { path: { provider } },
    body: { code, state },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, CONNECTIONS_UNREACHABLE);
}

// --- today ---

export type TodayItem = components["schemas"]["TodayItem"];
/** The schema marks defaulted fields optional; the client fills them in. */
export interface TodayQueue {
  items: TodayItem[];
  snoozed: number;
}
export type TodayKind = components["schemas"]["TodayKind"];

export type MessageList = components["schemas"]["MessageList"];
export type MessageThreadRow = components["schemas"]["MessageThread"];

/** Every email thread of the selected goal: drafted, scheduled, sent, replied. */
export async function fetchMessages(
  accessToken: string,
  signal?: AbortSignal,
): Promise<MessageList> {
  const result = await client.GET("/api/messages", {
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, "Could not reach your messages.");
}

export type DoNotContact = components["schemas"]["DoNotContactOut"];

const DNC_UNREACHABLE = "Could not reach your never contact list.";

/** Addresses and domains the API never sends to, from any goal. */
export async function fetchDoNotContact(
  accessToken: string,
  signal?: AbortSignal,
): Promise<DoNotContact[]> {
  const result = await client.GET("/api/do-not-contact", {
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, DNC_UNREACHABLE);
}

export async function addDoNotContact(
  entry: components["schemas"]["DoNotContactIn"],
  accessToken: string,
): Promise<DoNotContact> {
  const result = await client.POST("/api/do-not-contact", {
    body: entry,
    headers: authHeaders(accessToken),
  });
  return unwrap(result, DNC_UNREACHABLE);
}

export async function removeDoNotContact(entryId: string, accessToken: string): Promise<void> {
  const result = await client.DELETE("/api/do-not-contact/{entry_id}", {
    params: { path: { entry_id: entryId } },
    headers: authHeaders(accessToken),
  });
  if (result.response.status !== 204) unwrap(result, DNC_UNREACHABLE);
}

const TODAY_UNREACHABLE = "Could not reach your Today list.";

export async function fetchTodayQueue(
  accessToken: string,
  signal?: AbortSignal,
): Promise<TodayQueue> {
  const result = await client.GET("/api/today", {
    headers: authHeaders(accessToken),
    signal,
  });

  const queue = unwrap(result, TODAY_UNREACHABLE);
  return { items: queue.items ?? [], snoozed: queue.snoozed ?? 0 };
}

export async function snoozeTodayItem(
  kind: TodayKind,
  companyId: string,
  days: number,
  accessToken: string,
): Promise<void> {
  const result = await client.POST("/api/today/items/{kind}/{company_id}/snooze", {
    params: { path: { kind, company_id: companyId } },
    body: { days },
    headers: authHeaders(accessToken),
  });

  if (result.response.status !== 204) unwrap(result, TODAY_UNREACHABLE);
}

export async function finishTodayItem(
  kind: TodayKind,
  companyId: string,
  accessToken: string,
): Promise<void> {
  const result = await client.POST("/api/today/items/{kind}/{company_id}/done", {
    params: { path: { kind, company_id: companyId } },
    headers: authHeaders(accessToken),
  });

  if (result.response.status !== 204) unwrap(result, TODAY_UNREACHABLE);
}

/** Undoes a snooze or done. */
export async function undoTodayItem(
  kind: TodayKind,
  companyId: string,
  accessToken: string,
): Promise<void> {
  const result = await client.DELETE("/api/today/items/{kind}/{company_id}", {
    params: { path: { kind, company_id: companyId } },
    headers: authHeaders(accessToken),
  });

  if (result.response.status !== 204) unwrap(result, TODAY_UNREACHABLE);
}

// --- goals list ---

export type GoalRow = components["schemas"]["GoalOut"];

export async function fetchGoals(accessToken: string, signal?: AbortSignal): Promise<GoalRow[]> {
  const result = await client.GET("/api/goals", { headers: authHeaders(accessToken), signal });
  return unwrap(result, ONBOARDING_UNREACHABLE).items;
}

export async function createGoalRow(
  journey: string,
  title: string,
  accessToken: string,
  intent?: Record<string, unknown>,
): Promise<GoalRow> {
  const result = await client.POST("/api/goals", {
    body: {
      journey,
      title: title.trim().slice(0, GOAL_TITLE_MAX) || DEFAULT_GOAL_TITLE,
      ...(intent ? { intent } : {}),
    },
    headers: authHeaders(accessToken),
  });
  const goal = unwrap(result, ONBOARDING_UNREACHABLE);
  capture("goal_created", accessToken, { journey: goal.journey });
  return goal;
}

/** With `intent`, what the goal looks for changes too, and the API searches again. Parts left
 * out of it keep what is saved. */
export async function renameGoalRow(
  goalId: string,
  title: string,
  accessToken: string,
  intent?: Record<string, unknown>,
): Promise<GoalRow> {
  const result = await client.PATCH("/api/goals/{goal_id}", {
    params: { path: { goal_id: goalId } },
    body: {
      title: title.trim().slice(0, GOAL_TITLE_MAX) || DEFAULT_GOAL_TITLE,
      ...(intent ? { intent } : {}),
    },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, ONBOARDING_UNREACHABLE);
}

/** Deletes the goal and, with it, what its searches found. Finishing keeps everything. */
export async function deleteGoalRow(goalId: string, accessToken: string): Promise<void> {
  const result = await client.DELETE("/api/goals/{goal_id}", {
    params: { path: { goal_id: goalId } },
    headers: authHeaders(accessToken),
  });
  if (result.response.status !== 204) unwrap(result, ONBOARDING_UNREACHABLE);
}

/** Saves the goals' order, most important first; the API returns them in that order. */
export async function reorderGoals(goalIds: string[], accessToken: string): Promise<GoalRow[]> {
  const result = await client.POST("/api/goals/order", {
    body: { goal_ids: goalIds },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, ONBOARDING_UNREACHABLE).items;
}

export async function setGoalState(
  goalId: string,
  action: "pause" | "resume" | "done",
  accessToken: string,
): Promise<GoalRow> {
  const headers = authHeaders(accessToken);
  const params = { path: { goal_id: goalId } };
  const result =
    action === "pause"
      ? await client.POST("/api/goals/{goal_id}/pause", { params, headers })
      : action === "resume"
        ? await client.POST("/api/goals/{goal_id}/resume", { params, headers })
        : await client.POST("/api/goals/{goal_id}/done", { params, headers });
  const goal = unwrap(result, ONBOARDING_UNREACHABLE);
  capture("goal_status_changed", accessToken, { journey: goal.journey, status: goal.status });
  return goal;
}

// --- founder journey ---

export type FounderRun = components["schemas"]["FounderRun"];
export type FounderCustomer = components["schemas"]["Customer"];
export type FounderContact = components["schemas"]["FounderContactOut"];

const FOUNDER_UNREACHABLE = "Could not reach the customer search.";

export async function fetchGoalRow(
  goalId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<GoalRow> {
  const result = await client.GET("/api/goals/{goal_id}", {
    params: { path: { goal_id: goalId } },
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, FOUNDER_UNREACHABLE);
}

/** Parts left out of `intent` keep what is saved. */
export async function saveGoalIntent(
  goalId: string,
  intent: Record<string, unknown>,
  accessToken: string,
): Promise<GoalRow> {
  const result = await client.PATCH("/api/goals/{goal_id}", {
    params: { path: { goal_id: goalId } },
    body: { intent },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, FOUNDER_UNREACHABLE);
}

export type FounderProductRow = components["schemas"]["FounderProductOut"];
export type FounderProductList = components["schemas"]["FounderProductListOut"];
export type FounderProductIntent = components["schemas"]["FounderProductIn"]["intent"];

export async function fetchFounderProducts(
  goalId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<FounderProductList> {
  const result = await client.GET("/api/goals/{goal_id}/founder/products", {
    params: { path: { goal_id: goalId } },
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, FOUNDER_UNREACHABLE);
}

export async function fetchFounderProductRow(
  goalId: string,
  productId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<FounderProductRow> {
  const result = await client.GET("/api/goals/{goal_id}/founder/products/{product_id}", {
    params: { path: { goal_id: goalId, product_id: productId } },
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, FOUNDER_UNREACHABLE);
}

export async function createFounderProductRow(
  goalId: string,
  intent: FounderProductIntent,
  accessToken: string,
): Promise<FounderProductRow> {
  const result = await client.POST("/api/goals/{goal_id}/founder/products", {
    params: { path: { goal_id: goalId } },
    body: { intent },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, FOUNDER_UNREACHABLE);
}

/** Replaces the product's saved details with `intent`. */
export async function saveFounderProductRow(
  goalId: string,
  productId: string,
  intent: FounderProductIntent,
  accessToken: string,
): Promise<FounderProductRow> {
  const result = await client.PUT("/api/goals/{goal_id}/founder/products/{product_id}", {
    params: { path: { goal_id: goalId, product_id: productId } },
    body: { intent },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, FOUNDER_UNREACHABLE);
}

export type NotAFit = components["schemas"]["NotAFit"];
export type NotAFitBody = components["schemas"]["NotAFitIn"];

export async function markNotAFit(
  goalId: string,
  productId: string,
  body: NotAFitBody,
  accessToken: string,
): Promise<void> {
  const result = await client.PUT("/api/goals/{goal_id}/founder/products/{product_id}/not-a-fit", {
    params: { path: { goal_id: goalId, product_id: productId } },
    body,
    headers: authHeaders(accessToken),
  });
  unwrap(result, FOUNDER_UNREACHABLE);
}

export async function putBackCompany(
  goalId: string,
  productId: string,
  name: string,
  accessToken: string,
): Promise<void> {
  const result = await client.DELETE(
    "/api/goals/{goal_id}/founder/products/{product_id}/not-a-fit",
    {
      params: { path: { goal_id: goalId, product_id: productId }, query: { name } },
      headers: authHeaders(accessToken),
    },
  );
  unwrap(result, FOUNDER_UNREACHABLE);
}

export async function deleteFounderProductRow(
  goalId: string,
  productId: string,
  accessToken: string,
): Promise<void> {
  const result = await client.DELETE("/api/goals/{goal_id}/founder/products/{product_id}", {
    params: { path: { goal_id: goalId, product_id: productId } },
    headers: authHeaders(accessToken),
  });
  unwrap(result, FOUNDER_UNREACHABLE);
}

/** Starts a search for the product as saved, or returns the one already running. */
export async function startCustomerSearch(
  goalId: string,
  productId: string,
  accessToken: string,
): Promise<void> {
  const result = await client.POST("/api/goals/{goal_id}/founder/products/{product_id}/customers", {
    params: { path: { goal_id: goalId, product_id: productId } },
    headers: authHeaders(accessToken),
  });
  unwrap(result, FOUNDER_UNREACHABLE);
}

/** A search for one thing: more competitors, more investors, or a check of the companies an
 * earlier search did not read. Read back like any search. */
export async function startMoreSearch(
  goalId: string,
  productId: string,
  task: components["schemas"]["FindMoreIn"]["task"],
  accessToken: string,
): Promise<void> {
  const result = await client.POST(
    "/api/goals/{goal_id}/founder/products/{product_id}/customers/more",
    {
      params: { path: { goal_id: goalId, product_id: productId } },
      body: { task },
      headers: authHeaders(accessToken),
    },
  );
  unwrap(result, FOUNDER_UNREACHABLE);
}

export async function fetchCustomerSearch(
  goalId: string,
  productId: string,
  runId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<FounderRun> {
  const result = await client.GET(
    "/api/goals/{goal_id}/founder/products/{product_id}/customers/{run_id}",
    {
      params: { path: { goal_id: goalId, product_id: productId, run_id: runId } },
      headers: authHeaders(accessToken),
      signal,
    },
  );
  return unwrap(result, FOUNDER_UNREACHABLE);
}

export async function fetchLatestCustomerSearch(
  goalId: string,
  productId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<FounderRun> {
  const result = await client.GET(
    "/api/goals/{goal_id}/founder/products/{product_id}/customers/latest",
    {
      params: { path: { goal_id: goalId, product_id: productId } },
      headers: authHeaders(accessToken),
      signal,
    },
  );
  return unwrap(result, FOUNDER_UNREACHABLE);
}

export type ProductReadRun = components["schemas"]["ProductReadRun"];
export type ProductSuggestion = components["schemas"]["ProductSuggestion"];
const READ_UNREACHABLE = "Could not reach the website reader.";

export async function startProductRead(
  goalId: string,
  productId: string,
  website: string,
  accessToken: string,
): Promise<void> {
  const result = await client.POST(
    "/api/goals/{goal_id}/founder/products/{product_id}/product-read",
    {
      params: { path: { goal_id: goalId, product_id: productId } },
      // The server searches only when the product is still empty and was never searched.
      body: { website, then_search: true },
      headers: authHeaders(accessToken),
    },
  );
  unwrap(result, READ_UNREACHABLE);
}

export async function fetchLatestProductRead(
  goalId: string,
  productId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<ProductReadRun> {
  const result = await client.GET(
    "/api/goals/{goal_id}/founder/products/{product_id}/product-read/latest",
    {
      params: { path: { goal_id: goalId, product_id: productId } },
      headers: authHeaders(accessToken),
      signal,
    },
  );
  return unwrap(result, READ_UNREACHABLE);
}

export type SiteLook = components["schemas"]["SiteLook"];
export type ProductFileRead = components["schemas"]["ProductFileRead"];

/** The name, line and logo on a site's home page, in one quick request. */
export async function fetchSiteLook(
  website: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<SiteLook> {
  const result = await client.POST("/api/founder/site-look", {
    body: { website },
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, "Could not open that website.");
}

/** What a file says about the product. Nothing is saved and the file is never stored. */
export async function readProductFile(file: File, accessToken: string): Promise<ProductFileRead> {
  const result = await client.POST("/api/founder/product-file", {
    // Same multipart workaround as parseResume.
    body: { file: file as unknown as string },
    bodySerializer(body: { file: unknown }) {
      const form = new FormData();
      form.append("file", body.file as Blob);
      return form;
    },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, "Could not reach the file reader.");
}

/** Ask Introlee: one turn's live events (answer text, tool calls, approval cards),
 * streamed from /api/ask as SSE. Resolves when the stream ends. */
async function streamAsk(
  path: string,
  body: unknown,
  accessToken: string,
  onEvent: (event: AskEvent) => void,
): Promise<void> {
  let response: Response;
  try {
    response = await apiFetch(`${BASE_URL}${path}`, {
      // No body means a GET: a replay or a plan's events.
      method: body === undefined ? "GET" : "POST",
      headers: {
        ...authHeaders(accessToken),
        Accept: "text/event-stream",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Ask Introlee is unreachable right now.", 0);
  }
  if (!response.ok) {
    const failure: unknown = await response.json().catch(() => null);
    throw new ApiError(
      describeFailure(response.status, failure),
      response.status,
      errorEnvelope(failure)?.code,
    );
  }
  if (!response.body) throw new ApiError("Ask Introlee sent no answer.", 0);
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer = (buffer + decoder.decode(value, { stream: true })).replace(/\r\n/g, "\n");
      let boundary = buffer.indexOf("\n\n");
      while (boundary !== -1) {
        const frame = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);
        const data = frame
          .split("\n")
          .find((line) => line.startsWith("data: "))
          ?.slice(6);
        if (data) {
          const parsed: unknown = JSON.parse(data);
          if (
            parsed &&
            typeof parsed === "object" &&
            typeof (parsed as AskEvent).type === "string"
          ) {
            onEvent(parsed as AskEvent);
          }
        }
        boundary = buffer.indexOf("\n\n");
      }
    }
  } finally {
    reader.releaseLock();
  }
}

export type AskFile = components["schemas"]["AskFileOut"];

/** Reads one file for Ask and keeps what it says for a while. A picture is read by the
 * person's model, so this can take a minute. */
export async function attachAskFile(
  file: File,
  accessToken: string,
  signal?: AbortSignal,
): Promise<AskFile> {
  const result = await client.POST("/api/ask/files", {
    // Same multipart workaround as parseResume.
    body: { file: file as unknown as string },
    bodySerializer(body: { file: unknown }) {
      const form = new FormData();
      form.append("file", body.file as Blob);
      return form;
    },
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, "Ask Introlee is unreachable right now.");
}

export function sendAskMessage(
  threadId: string,
  text: string,
  goalId: string | null,
  viewingId: string | null,
  fileIds: string[],
  accessToken: string,
  onEvent: (event: AskEvent) => void,
): Promise<void> {
  return streamAsk(
    `/api/ask/threads/${encodeURIComponent(threadId)}/messages`,
    { text, goal_id: goalId, viewing_id: viewingId, file_ids: fileIds },
    accessToken,
    onEvent,
  );
}

export function resumeAsk(
  threadId: string,
  approvalId: string,
  decision: "approve" | "reject",
  accessToken: string,
  onEvent: (event: AskEvent) => void,
): Promise<void> {
  return streamAsk(
    `/api/ask/threads/${encodeURIComponent(threadId)}/resume`,
    { approval_id: approvalId, decision },
    accessToken,
    onEvent,
  );
}

/** A started plan's live events: each mission starting and ending, then the plan's end. */
export function streamPlanEvents(
  planId: string,
  accessToken: string,
  onEvent: (event: AskEvent) => void,
): Promise<void> {
  return streamAsk(
    `/api/ask/plans/${encodeURIComponent(planId)}/events`,
    undefined,
    accessToken,
    onEvent,
  );
}

async function askJson(
  path: string,
  accessToken: string,
  method = "GET",
  body?: unknown,
): Promise<unknown> {
  let response: Response;
  try {
    response = await apiFetch(`${BASE_URL}${path}`, {
      method,
      headers:
        body === undefined
          ? authHeaders(accessToken)
          : { ...authHeaders(accessToken), "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Ask Introlee is unreachable right now.", 0);
  }
  const result: unknown = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(
      describeFailure(response.status, result),
      response.status,
      errorEnvelope(result)?.code,
    );
  }
  return result;
}

/** The person's Ask threads kept on the server, newest first. */
export async function listAskThreads(accessToken: string): Promise<ServerThread[]> {
  const body = (await askJson("/api/ask/threads", accessToken)) as { items?: ServerThread[] };
  return body?.items ?? [];
}

/** A thread's messages as the server keeps them (another device's threads included). */
export async function openAskThread(threadId: string, accessToken: string): Promise<HistoryItem[]> {
  const body = (await askJson(
    `/api/ask/threads/${encodeURIComponent(threadId)}/messages`,
    accessToken,
  )) as { items?: HistoryItem[] };
  return body?.items ?? [];
}

export async function deleteAskThread(threadId: string, accessToken: string): Promise<void> {
  await askJson(`/api/ask/threads/${encodeURIComponent(threadId)}`, accessToken, "DELETE");
}

/** Projects run by inroad-agents. Nothing is ever sent from a project. */
export async function listProjects(accessToken: string): Promise<ServerProject[]> {
  const body = (await askJson("/api/projects", accessToken)) as { items?: ServerProject[] };
  return body?.items ?? [];
}

export async function startProject(
  goalId: string,
  request: string,
  accessToken: string,
): Promise<ServerProject> {
  return (await askJson("/api/projects", accessToken, "POST", {
    goal_id: goalId,
    request,
  })) as ServerProject;
}

/** The plan inroad-agents would run for a request, without starting it. */
export interface ProjectPreview {
  name: string;
  steps: { id: string; label: string; asks: boolean }[];
  search: { agent: string; brief: unknown }[];
}

export async function previewProject(
  goalId: string,
  request: string,
  accessToken: string,
): Promise<ProjectPreview> {
  return (await askJson("/api/projects/preview", accessToken, "POST", {
    goal_id: goalId,
    request,
  })) as ProjectPreview;
}

export async function projectAction(
  projectId: string,
  action: "pause" | "resume" | "approve",
  accessToken: string,
): Promise<ServerProject> {
  return (await askJson(
    `/api/projects/${encodeURIComponent(projectId)}/${action}`,
    accessToken,
    "POST",
  )) as ServerProject;
}

/** For the per-journey call files beside this one (meet-people.ts), so they
 * share the one transport and error handling. */
export { authHeaders, client as apiClient, unwrap };

// --- founder outreach ---

/** Saves a customer as a person to write to. Nothing is written or sent. */
export async function startFounderContact(
  goalId: string,
  productId: string,
  body: { runId: string; rank: number; name?: string; companyKey?: string },
  accessToken: string,
): Promise<FounderContact> {
  const result = await client.POST("/api/goals/{goal_id}/founder/products/{product_id}/outreach", {
    params: { path: { goal_id: goalId, product_id: productId } },
    body: {
      run_id: body.runId,
      rank: body.rank,
      name: body.name ?? null,
      company_key: body.companyKey ?? null,
    },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, FOUNDER_UNREACHABLE);
}

export async function fetchFounderContacts(
  goalId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<FounderContact[]> {
  const result = await client.GET("/api/goals/{goal_id}/founder/outreach", {
    params: { path: { goal_id: goalId } },
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, FOUNDER_UNREACHABLE);
}

export async function saveFounderContactEmail(
  goalId: string,
  personId: string,
  email: string,
  accessToken: string,
): Promise<FounderContact> {
  const result = await client.PATCH("/api/goals/{goal_id}/founder/outreach/{person_id}", {
    params: { path: { goal_id: goalId, person_id: personId } },
    body: { email },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, FOUNDER_UNREACHABLE);
}

export type MeetReport = components["schemas"]["MeetReport"];

const REPORTS_UNREACHABLE = "Could not reach the reports service.";

/** Everything the meet people Reports dashboard reads, in one call. */
export async function fetchMeetReport(
  goalId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<MeetReport> {
  const result = await client.GET("/api/goals/{goal_id}/report", {
    params: { path: { goal_id: goalId } },
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, REPORTS_UNREACHABLE);
}

export type SendLogList = components["schemas"]["SendLogList"];
export type SendLogEntry = components["schemas"]["SendLogOut"];

/** What automatic sending did, newest first, with the reason for each decision. */
export async function fetchAutoSendLog(
  accessToken: string,
  signal?: AbortSignal,
): Promise<SendLogList> {
  const result = await client.GET("/api/outreach/auto-log", {
    params: { query: { limit: 20 } },
    headers: authHeaders(accessToken),
    signal,
  });

  return unwrap(result, SETTINGS_UNREACHABLE);
}
