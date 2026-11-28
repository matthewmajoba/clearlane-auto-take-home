/**
 * Campaign attribution helpers.
 *
 * Pure functions live here so they can be unit tested and shared by the
 * client (links, analytics, form payload) and the mock API route.
 */

export const ATTRIBUTION_KEYS = ["utm_source", "utm_campaign", "click_id"] as const;

export type AttributionKey = (typeof ATTRIBUTION_KEYS)[number];
export type Attribution = Partial<Record<AttributionKey, string>>;

export const ATTRIBUTION_STORAGE_KEY = "clearlane:attribution";

/** Generous cap so a malformed or hostile URL can't bloat storage or payloads. */
const MAX_VALUE_LENGTH = 200;

function clean(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim().slice(0, MAX_VALUE_LENGTH);
  return trimmed.length > 0 ? trimmed : undefined;
}

/** Reads only the supported keys from a query string; ignores everything else. */
export function parseAttribution(search: string | URLSearchParams): Attribution {
  const params = typeof search === "string" ? new URLSearchParams(search) : search;
  const result: Attribution = {};
  for (const key of ATTRIBUTION_KEYS) {
    const value = clean(params.get(key));
    if (value) result[key] = value;
  }
  return result;
}

export function hasAttribution(attribution: Attribution): boolean {
  return ATTRIBUTION_KEYS.some((key) => Boolean(attribution[key]));
}

/** Validates an unknown value (e.g. JSON from storage or a request body). */
export function sanitizeAttribution(input: unknown): Attribution {
  if (!input || typeof input !== "object") return {};
  const source = input as Record<string, unknown>;
  const result: Attribution = {};
  for (const key of ATTRIBUTION_KEYS) {
    const value = clean(source[key]);
    if (value) result[key] = value;
  }
  return result;
}

/**
 * Appends attribution to an internal href. Params already present on the href
 * win, and any #hash is kept at the end.
 */
export function withAttribution(href: string, attribution: Attribution): string {
  if (!hasAttribution(attribution)) return href;

  const hashIndex = href.indexOf("#");
  const hash = hashIndex >= 0 ? href.slice(hashIndex) : "";
  const withoutHash = hashIndex >= 0 ? href.slice(0, hashIndex) : href;
  const queryIndex = withoutHash.indexOf("?");
  const path = queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash;
  const params = new URLSearchParams(queryIndex >= 0 ? withoutHash.slice(queryIndex + 1) : "");

  for (const key of ATTRIBUTION_KEYS) {
    const value = attribution[key];
    if (value && !params.has(key)) params.set(key, value);
  }

  const query = params.toString();
  return `${path}${query ? `?${query}` : ""}${hash}`;
}

/**
 * Decides which attribution applies to this page view.
 *
 * - If the URL carries any supported key, the URL wins as a complete set (we
 *   never mix keys from two different campaigns) and it is saved for the
 *   session.
 * - Otherwise we fall back to what was saved earlier in the session, so a
 *   visitor who lands on the article from an ad, then clicks around, still
 *   carries the original campaign into the comparison flow.
 */
export function resolveAttribution(search: string, storage: Storage | null): Attribution {
  const fromUrl = parseAttribution(search);
  if (hasAttribution(fromUrl)) {
    try {
      storage?.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(fromUrl));
    } catch {
      // Storage can be full or blocked (private mode); the URL value still applies.
    }
    return fromUrl;
  }

  try {
    const stored = storage?.getItem(ATTRIBUTION_STORAGE_KEY);
    return stored ? sanitizeAttribution(JSON.parse(stored)) : {};
  } catch {
    return {};
  }
}
