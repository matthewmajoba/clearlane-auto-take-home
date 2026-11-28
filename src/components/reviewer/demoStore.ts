"use client";

import { useSyncExternalStore } from "react";
import { withAttribution } from "@/lib/attribution";
import { clearResume } from "@/lib/client/draftStore";

/**
 * Guided demo progress. Kept in sessionStorage so the demo survives the full
 * page loads it uses (a fresh page gives each run a clean form and a clean
 * event log), and ends when the tab closes.
 */
export type DemoState = { active: boolean; step: number };

const KEY = "cl_demo";
const OFF: DemoState = Object.freeze({ active: false, step: 0 });

/** A sample ad click, so the demo can show attribution being captured. */
export const DEMO_ATTRIBUTION = {
  utm_source: "google",
  utm_campaign: "reviewer_demo",
  click_id: "clk_demo_001",
};

let state: DemoState | null = null;
const listeners = new Set<() => void>();

function storage(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function read(): DemoState {
  try {
    const parsed = JSON.parse(storage()?.getItem(KEY) ?? "null");
    if (parsed && typeof parsed.active === "boolean" && Number.isInteger(parsed.step)) return parsed;
  } catch {
    // Unreadable or blocked storage: treat as no demo.
  }
  return OFF;
}

export function getDemo(): DemoState {
  if (typeof window === "undefined") return OFF;
  state ??= read();
  return state;
}

export function setDemo(next: DemoState) {
  state = next;
  try {
    if (next.active) storage()?.setItem(KEY, JSON.stringify(next));
    else storage()?.removeItem(KEY);
  } catch {
    // The demo still works for this page load.
  }
  listeners.forEach((listener) => listener());
}

export function useDemo(): DemoState {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getDemo,
    () => OFF,
  );
}

/** URL of the campaign page as a visitor from the sample ad would land on it. */
export function demoLandingUrl() {
  return withAttribution("/compare", DEMO_ATTRIBUTION);
}

/** Starts (or restarts) the demo on a fresh load of the campaign page. */
export function startDemo() {
  setDemo({ active: true, step: 0 });
  clearResume(); // Each run starts from the first question.
  window.location.assign(demoLandingUrl());
}

export function endDemo() {
  setDemo(OFF);
}
