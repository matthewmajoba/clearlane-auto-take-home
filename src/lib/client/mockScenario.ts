"use client";

import { useSyncExternalStore } from "react";

/**
 * Controls how the mock comparison API responds, so reviewers can exercise
 * the error and retry path.
 *
 *   ?mock_error=once    first submission fails, the retry succeeds
 *   ?mock_error=always  every submission fails
 *
 * The same setting can be changed at any time from the on-page debug panel.
 */
export type MockScenario = "success" | "fail-once" | "fail-always";

let scenario: MockScenario | null = null;
const listeners = new Set<() => void>();

function fromUrl(): MockScenario {
  const value = new URLSearchParams(window.location.search).get("mock_error");
  if (value === "once" || value === "1" || value === "true") return "fail-once";
  if (value === "always") return "fail-always";
  return "success";
}

export function getMockScenario(): MockScenario {
  if (typeof window === "undefined") return "success";
  scenario ??= fromUrl();
  return scenario;
}

export function setMockScenario(next: MockScenario) {
  scenario = next;
  listeners.forEach((listener) => listener());
}

/** Called once per request. A "fail-once" scenario is used up by the failure. */
export function shouldSimulateFailure(): boolean {
  const current = getMockScenario();
  if (current === "fail-once") {
    setMockScenario("success");
    return true;
  }
  return current === "fail-always";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useMockScenario(): MockScenario {
  return useSyncExternalStore(subscribe, getMockScenario, () => "success");
}
