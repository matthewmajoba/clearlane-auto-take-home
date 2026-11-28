"use client";

const SESSION_KEY = "clearlane:session_id";
let memoryFallback: string | null = null;

function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Pseudonymous id for joining events to a submission. Lives for the tab session. */
export function getSessionId(): string {
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const id = createId();
    window.sessionStorage.setItem(SESSION_KEY, id);
    return id;
  } catch {
    memoryFallback ??= createId();
    return memoryFallback;
  }
}
