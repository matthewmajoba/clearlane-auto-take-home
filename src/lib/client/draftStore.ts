"use client";

import { useSyncExternalStore } from "react";
import { isAgeRangeId, type AgeRangeId } from "@/lib/ageRanges";
import { isDraftId, type ComparisonDraft } from "@/lib/comparison";

/**
 * Early capture state, shared by the form, the debug panel and the guided
 * demo.
 *
 * - `last` is what the debug panel shows: the draft payload and whether the
 *   background save worked.
 * - The resume record (sessionStorage, this tab only) lets a visitor who
 *   comes back mid-flow land on the ZIP question with their age kept. It is
 *   cleared when the comparison starts or the visitor starts over.
 */
export type DraftStatus = "saving" | "saved" | "failed" | "restored";
export type DraftSnapshot = {
  status: DraftStatus;
  payload: ComparisonDraft | null;
  draftId: string | null;
};

const RESUME_KEY = "cl_draft";

let last: DraftSnapshot | null = null;
const listeners = new Set<() => void>();

export function setLastDraft(next: DraftSnapshot | null) {
  last = next;
  listeners.forEach((listener) => listener());
}

export function useLastDraft(): DraftSnapshot | null {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => last,
    () => null,
  );
}

type ResumeRecord = { age: AgeRangeId; draftId: string | null };

function storage(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function readResume(): ResumeRecord | null {
  try {
    const parsed = JSON.parse(storage()?.getItem(RESUME_KEY) ?? "null");
    if (parsed && isAgeRangeId(parsed.age)) {
      return { age: parsed.age, draftId: isDraftId(parsed.draftId) ? parsed.draftId : null };
    }
  } catch {
    // Unreadable or blocked storage: start fresh.
  }
  return null;
}

export function writeResume(record: ResumeRecord) {
  try {
    storage()?.setItem(RESUME_KEY, JSON.stringify(record));
  } catch {
    // Resume is a convenience; the flow works without it.
  }
}

export function clearResume() {
  try {
    storage()?.removeItem(RESUME_KEY);
  } catch {
    // Nothing to clear.
  }
}
