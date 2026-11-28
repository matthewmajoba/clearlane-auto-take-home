"use client";

import { useSyncExternalStore } from "react";
import type { ComparisonDraft } from "@/lib/comparison";

/**
 * Early capture state, shared by the form, the debug panel and the guided
 * demo.
 *
 * `last` is what the debug panel shows: the draft payload and whether the
 * background save worked. Nothing is kept across page loads, so every visit
 * starts at the first question.
 */
export type DraftStatus = "saving" | "saved" | "failed";
export type DraftSnapshot = {
  status: DraftStatus;
  payload: ComparisonDraft | null;
  draftId: string | null;
};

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
