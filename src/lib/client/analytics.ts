"use client";

import { useSyncExternalStore } from "react";
import type { Attribution } from "@/lib/attribution";
import { CONVERSION_EVENT, toDataLayerEntry, type DataLayerEntry } from "@/lib/dataLayer";
import type { ZipErrorReason } from "@/lib/zip";
import { getClientAttribution } from "./attributionStore";
import { getSessionId } from "./session";

/**
 * Mock analytics.
 *
 * Each event's allowed properties are typed below. Personal answers (age
 * range, ZIP code) are intentionally not part of any event type, so they
 * can't be sent by accident: they only travel in the comparison request
 * itself.
 *
 * Each event is also pushed to `window.dataLayer`, so Google Tag Manager
 * (and the ad platform tags inside it) can use it without code changes.
 * See docs/tracking.md.
 */
export type AnalyticsEventMap = {
  landing_page_viewed: { landing_variant: string };
  /** `source` says where the tap happened: the landing form, its closing CTA, or the homepage hero form. */
  age_selected: { step: 1; is_change: boolean; source: AgeSelectSource };
  zip_validation_failed: { reason: ZipErrorReason };
  comparison_request_failed: { attempt: number; error_code: string };
  comparison_started: { attempt: number; comparison_id: string };
};

export type AgeSelectSource = "landing" | "closing_cta" | "homepage";

export type AnalyticsEventName = keyof AnalyticsEventMap;

export type AnalyticsEvent = {
  [E in AnalyticsEventName]: {
    event: E;
    timestamp: string;
    page_path: string;
    session_id: string;
    /** Which page version the visitor saw, or null outside the comparison flow. */
    landing_variant: string | null;
    attribution: Attribution;
    properties: AnalyticsEventMap[E];
  };
}[AnalyticsEventName];

declare global {
  interface Window {
    /** Read by the Playwright tests and handy in DevTools. */
    __clearlaneEvents?: AnalyticsEvent[];
    dataLayer?: DataLayerEntry[];
  }
}

let events: AnalyticsEvent[] = [];
let currentVariant: string | null = null;
/** A conversion is counted once per comparison id, whatever happens in the UI. */
const pushedConversions = new Set<string>();
const listeners = new Set<() => void>();
const NO_EVENTS: AnalyticsEvent[] = [];

function emit() {
  window.__clearlaneEvents = events;
  listeners.forEach((listener) => listener());
}

/** Set by the comparison flow while it's on the page, so every event carries the variant. */
export function setAnalyticsVariant(variant: string | null) {
  currentVariant = variant;
  variantListeners.forEach((listener) => listener());
}

const variantListeners = new Set<() => void>();

/** The variant id of the comparison flow on the page right now, or null. */
export function useCurrentVariant(): string | null {
  return useSyncExternalStore(
    (listener) => {
      variantListeners.add(listener);
      return () => variantListeners.delete(listener);
    },
    () => currentVariant,
    () => null,
  );
}

function pushToDataLayer(entry: AnalyticsEvent) {
  const layer = (window.dataLayer ??= []);
  const pushed = toDataLayerEntry({ ...entry, properties: entry.properties });
  if (entry.event === CONVERSION_EVENT) {
    const id = String(pushed.conversion_id);
    if (pushedConversions.has(id)) return;
    pushedConversions.add(id);
  }
  layer.push(pushed);
}

export function track<E extends AnalyticsEventName>(event: E, properties: AnalyticsEventMap[E]) {
  if (typeof window === "undefined") return;
  const entry = {
    event,
    timestamp: new Date().toISOString(),
    page_path: window.location.pathname,
    session_id: getSessionId(),
    landing_variant: currentVariant,
    attribution: getClientAttribution(),
    properties,
  } as AnalyticsEvent;

  events = [...events, entry];
  console.info(`%c[analytics] ${event}`, "color:#0f766e;font-weight:600", entry);
  pushToDataLayer(entry);
  emit();
}

export function clearEvents() {
  events = [];
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useAnalyticsEvents(): AnalyticsEvent[] {
  return useSyncExternalStore(subscribe, () => events, () => NO_EVENTS);
}
