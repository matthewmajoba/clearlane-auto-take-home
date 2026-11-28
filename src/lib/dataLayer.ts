import type { Attribution } from "@/lib/attribution";

/**
 * Maps an analytics event to a Google Tag Manager `dataLayer` push.
 *
 * Kept flat so each value is one Data Layer Variable in GTM
 * (`comparison_id`, `utm_source`, ...). GTM merges pushes into one model, so
 * every push resets the event-specific keys: otherwise `reason` from a ZIP
 * error would still be set when `comparison_started` fires.
 *
 * Personal answers (age range, ZIP) never reach this function; the event
 * types in `client/analytics.ts` don't allow them.
 */
export type DataLayerValue = string | number | boolean | null | undefined;
export type DataLayerEntry = { event: string } & Record<string, DataLayerValue>;

/** Every event-specific key used by any event. */
export const EVENT_KEYS = [
  "step",
  "is_change",
  "source",
  "reason",
  "attempt",
  "error_code",
  "comparison_id",
  "conversion_id",
] as const;

/** The event GTM should treat as the conversion. */
export const CONVERSION_EVENT = "comparison_started";

export function toDataLayerEntry(input: {
  event: string;
  page_path: string;
  session_id: string;
  landing_variant: string | null;
  attribution: Attribution;
  properties: Record<string, DataLayerValue>;
}): DataLayerEntry {
  const reset = Object.fromEntries(EVENT_KEYS.map((key) => [key, undefined]));
  const entry: DataLayerEntry = {
    event: input.event,
    page_path: input.page_path,
    session_id: input.session_id,
    landing_variant: input.landing_variant,
    utm_source: input.attribution.utm_source ?? null,
    utm_campaign: input.attribution.utm_campaign ?? null,
    click_id: input.attribution.click_id ?? null,
    ...reset,
    ...input.properties,
  };
  // Ad platforms dedupe on an order/event id; the API's comparison id is it.
  if (input.event === CONVERSION_EVENT && typeof input.properties.comparison_id === "string") {
    entry.conversion_id = input.properties.comparison_id;
  }
  return entry;
}
