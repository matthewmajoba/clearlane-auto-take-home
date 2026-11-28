"use client";

import { useSyncExternalStore } from "react";
import {
  MOCK_SCENARIO_HEADER,
  type ComparisonDraft,
  type ComparisonRequest,
  type ComparisonResponse,
  type DraftResponse,
} from "@/lib/comparison";

export class ComparisonRequestError extends Error {
  constructor(
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ComparisonRequestError";
  }
}

const TIMEOUT_MS = 10_000;

// The last request body, for the debug panel on any page.
const lastRequestListeners = new Set<() => void>();
export function useLastRequest(): ComparisonRequest | null {
  return useSyncExternalStore(
    (listener) => {
      lastRequestListeners.add(listener);
      return () => lastRequestListeners.delete(listener);
    },
    () => window.__clearlaneLastRequest ?? null,
    () => null,
  );
}

declare global {
  interface Window {
    /** The last request body, for the guided demo and debugging. */
    __clearlaneLastRequest?: ComparisonRequest;
  }
}

/**
 * POSTs to the local mock API (src/app/api/comparisons/route.ts). Any
 * non-2xx response, timeout or network failure becomes a
 * ComparisonRequestError so the form has one error path to handle.
 */
export async function startComparison(
  payload: ComparisonRequest,
  options: { simulateFailure: boolean; signal?: AbortSignal },
): Promise<string> {
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  const signal = options.signal ? AbortSignal.any([options.signal, timeout]) : timeout;

  window.__clearlaneLastRequest = payload;
  lastRequestListeners.forEach((listener) => listener());

  let response: Response;
  try {
    response = await fetch("/api/comparisons", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(options.simulateFailure ? { [MOCK_SCENARIO_HEADER]: "error" } : {}),
      },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (error) {
    const code = timeout.aborted ? "timeout" : "network_error";
    throw new ComparisonRequestError(code, error instanceof Error ? error.message : String(error));
  }

  let data: ComparisonResponse | null = null;
  try {
    data = (await response.json()) as ComparisonResponse;
  } catch {
    // Fall through to the generic error below.
  }

  if (!response.ok || !data || !data.ok) {
    const code = data && !data.ok ? data.error_code : `http_${response.status}`;
    throw new ComparisonRequestError(code, data && !data.ok ? data.message : response.statusText);
  }
  return data.comparison_id;
}

/**
 * Saves the early-capture draft in the background. Never throws and never
 * blocks the form: on any failure it returns null and the visitor carries
 * on. `keepalive` lets the request finish even if the visitor leaves the
 * page right after tapping, which is exactly the visit worth recording.
 */
export async function saveDraft(payload: ComparisonDraft): Promise<string | null> {
  try {
    const response = await fetch("/api/comparisons/drafts", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
      signal: AbortSignal.timeout(5_000),
    });
    const data = (await response.json()) as DraftResponse;
    return response.ok && data.ok ? data.draft_id : null;
  } catch {
    return null;
  }
}
