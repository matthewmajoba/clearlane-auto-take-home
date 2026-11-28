import { isAgeRangeId, type AgeRangeId } from "@/lib/ageRanges";
import { sanitizeAttribution, type Attribution } from "@/lib/attribution";
import { validateZip } from "@/lib/zip";

/** Shared by the landing page form and the mock API route. */
export const LANDING_VARIANT = "clearlane-age-v1";
/** The same flow embedded in the homepage hero. */
export const HOMEPAGE_VARIANT = "clearlane-home-v1";
export const MOCK_SCENARIO_HEADER = "x-mock-scenario";

export type ComparisonRequest = {
  age_range: AgeRangeId;
  /** Always a string so leading zeros survive. */
  zip: string;
  attribution: Attribution;
  session_id: string;
  landing_variant: string;
  attempt: number;
  /** The draft saved when the age was chosen, so the two can be joined. */
  draft_id?: string;
};

/**
 * Early capture: saved the moment an age range is chosen, before the ZIP.
 * Goes to ClearLane's own API (never to analytics), so a visit that stops
 * after one answer still shows up in the server-side funnel by campaign.
 * Only non-identifying answers are captured this way.
 */
export type ComparisonDraft = {
  age_range: AgeRangeId;
  attribution: Attribution;
  session_id: string;
  landing_variant: string;
  /** Present when updating an earlier draft (the visitor changed their age). */
  draft_id?: string;
};

export type DraftResponse = { ok: true; draft_id: string } | ComparisonFailure;

const DRAFT_ID = /^DRF-[A-Z0-9]{8}$/;

export function isDraftId(value: unknown): value is string {
  return typeof value === "string" && DRAFT_ID.test(value);
}

export type ComparisonSuccess = { ok: true; comparison_id: string };
export type ComparisonFailure = { ok: false; error_code: string; message: string };
export type ComparisonResponse = ComparisonSuccess | ComparisonFailure;

/** Server-side check of an untrusted request body. */
export function parseComparisonRequest(
  body: unknown,
): { ok: true; value: ComparisonRequest } | { ok: false; message: string } {
  if (!body || typeof body !== "object") return { ok: false, message: "Body must be a JSON object." };
  const input = body as Record<string, unknown>;

  if (!isAgeRangeId(input.age_range)) return { ok: false, message: "Unknown age_range." };
  const zip = validateZip(typeof input.zip === "string" ? input.zip : "");
  if (!zip.ok) return { ok: false, message: zip.message };

  return {
    ok: true,
    value: {
      age_range: input.age_range,
      zip: zip.zip,
      attribution: sanitizeAttribution(input.attribution),
      session_id: typeof input.session_id === "string" ? input.session_id.slice(0, 64) : "",
      landing_variant: typeof input.landing_variant === "string" ? input.landing_variant.slice(0, 64) : "",
      attempt: typeof input.attempt === "number" ? input.attempt : 1,
      ...(isDraftId(input.draft_id) ? { draft_id: input.draft_id } : {}),
    },
  };
}

/** Server-side check of an untrusted draft body. */
export function parseDraftRequest(
  body: unknown,
): { ok: true; value: ComparisonDraft } | { ok: false; message: string } {
  if (!body || typeof body !== "object") return { ok: false, message: "Body must be a JSON object." };
  const input = body as Record<string, unknown>;
  if (!isAgeRangeId(input.age_range)) return { ok: false, message: "Unknown age_range." };
  // A draft is only ever an age range: anything else in the body is dropped.
  return {
    ok: true,
    value: {
      age_range: input.age_range,
      attribution: sanitizeAttribution(input.attribution),
      session_id: typeof input.session_id === "string" ? input.session_id.slice(0, 64) : "",
      landing_variant: typeof input.landing_variant === "string" ? input.landing_variant.slice(0, 64) : "",
      ...(isDraftId(input.draft_id) ? { draft_id: input.draft_id } : {}),
    },
  };
}
