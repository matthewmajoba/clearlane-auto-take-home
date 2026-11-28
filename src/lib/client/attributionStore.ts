"use client";

import { useSyncExternalStore } from "react";
import { resolveAttribution, type Attribution } from "@/lib/attribution";

const EMPTY: Attribution = Object.freeze({});
let cached: Attribution | null = null;

function getSessionStorage(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

/**
 * Attribution for this page load. Resolved once, lazily, on the client:
 * campaign params only arrive with a full page load (an ad click), so they
 * can't change during client-side navigation.
 */
export function getClientAttribution(): Attribution {
  if (typeof window === "undefined") return EMPTY;
  if (!cached) cached = resolveAttribution(window.location.search, getSessionStorage());
  return cached;
}

const subscribe = () => () => {};

/**
 * Server render and hydration see an empty object, then React re-renders with
 * the real value, so there is no hydration mismatch.
 */
export function useAttribution(): Attribution {
  return useSyncExternalStore(subscribe, getClientAttribution, () => EMPTY);
}
