"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import { type AgeRangeId } from "@/lib/ageRanges";
import { HOMEPAGE_VARIANT, LANDING_VARIANT, type ComparisonDraft, type ComparisonRequest } from "@/lib/comparison";
import { validateZip } from "@/lib/zip";
import { setAnalyticsVariant, track, type AgeSelectSource } from "@/lib/client/analytics";
import { getClientAttribution } from "@/lib/client/attributionStore";
import { ComparisonRequestError, saveDraft, startComparison } from "@/lib/client/comparisonApi";
import { clearResume, readResume, setLastDraft, writeResume } from "@/lib/client/draftStore";
import { shouldSimulateFailure } from "@/lib/client/mockScenario";
import { getSessionId } from "@/lib/client/session";

/* --------------------------------------------------------------------------
   State
   -------------------------------------------------------------------------- */
export type Step = "age" | "zip";
export type Status = "idle" | "submitting" | "success" | "error";

export type ComparisonState = {
  step: Step;
  age: AgeRangeId | null;
  zip: string;
  zipError: string | null;
  status: Status;
  attempts: number;
  comparisonId: string | null;
  lastPayload: ComparisonRequest | null;
};

type Action =
  | { type: "age_selected"; age: AgeRangeId }
  | { type: "restored"; age: AgeRangeId }
  | { type: "edit_age" }
  | { type: "zip_changed"; zip: string }
  | { type: "zip_invalid"; message: string }
  | { type: "submit_started"; payload: ComparisonRequest }
  | { type: "submit_succeeded"; comparisonId: string }
  | { type: "submit_failed" }
  | { type: "reset" };

const initialState: ComparisonState = {
  step: "age",
  age: null,
  zip: "",
  zipError: null,
  status: "idle",
  attempts: 0,
  comparisonId: null,
  lastPayload: null,
};

export function comparisonReducer(state: ComparisonState, action: Action): ComparisonState {
  switch (action.type) {
    case "age_selected":
      return { ...state, age: action.age, step: "zip", status: state.status === "error" ? "idle" : state.status };
    case "restored":
      // Only into a fresh form: never overwrite answers given on this page.
      return state.age === null && state.status === "idle" ? { ...state, age: action.age, step: "zip" } : state;
    case "edit_age":
      return { ...state, step: "age" };
    case "zip_changed": {
      // Once an error is showing, re-check as they type so it clears the
      // moment the value is fixed (but never nag before the first submit).
      const zipError = state.zipError ? (validateZip(action.zip).ok ? null : state.zipError) : null;
      return { ...state, zip: action.zip, zipError };
    }
    case "zip_invalid":
      return { ...state, zipError: action.message, status: "idle" };
    case "submit_started":
      return { ...state, status: "submitting", zipError: null, attempts: action.payload.attempt, lastPayload: action.payload };
    case "submit_succeeded":
      return { ...state, status: "success", comparisonId: action.comparisonId };
    case "submit_failed":
      return { ...state, status: "error" };
    case "reset":
      return { ...initialState, lastPayload: state.lastPayload };
  }
}

/* --------------------------------------------------------------------------
   Context
   -------------------------------------------------------------------------- */
type FocusTarget = "age" | "zip" | "submit" | "success";

type ComparisonContextValue = {
  state: ComparisonState;
  placement: Placement;
  selectAge: (age: AgeRangeId, options: { source: AgeSelectSource; scroll?: boolean }) => void;
  editAge: () => void;
  setZip: (zip: string) => void;
  submit: () => Promise<void>;
  reset: () => void;
  /** Scrolls to the form card and focuses the next thing to do. */
  focusForm: () => void;
  cardRef: RefObject<HTMLElement | null>;
  ageGroupRef: RefObject<HTMLDivElement | null>;
  zipInputRef: RefObject<HTMLInputElement | null>;
  submitButtonRef: RefObject<HTMLButtonElement | null>;
  successHeadingRef: RefObject<HTMLHeadingElement | null>;
};

const ComparisonContext = createContext<ComparisonContextValue | null>(null);

export function useComparison() {
  const value = useContext(ComparisonContext);
  if (!value) throw new Error("useComparison must be used inside <ComparisonProvider>");
  return value;
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * `placement` says which page hosts the form. The same flow runs in the
 * campaign landing page and, in place, in the homepage hero; it decides the
 * `source` on age_selected and whether a landing page view is logged (the
 * primary metric's denominator is campaign-page visits only).
 *
 * The page version id (campaign or homepage) goes with every event and the
 * request, so results can be split by where the comparison started.
 */
export type Placement = "landing" | "homepage";

export function ComparisonProvider({
  children,
  placement = "landing",
}: {
  children: ReactNode;
  placement?: Placement;
}) {
  const [state, dispatch] = useReducer(comparisonReducer, initialState);
  const variant = placement === "homepage" ? HOMEPAGE_VARIANT : LANDING_VARIANT;

  const card = useRef<HTMLElement | null>(null);
  const ageGroup = useRef<HTMLDivElement | null>(null);
  const zipInput = useRef<HTMLInputElement | null>(null);
  const submitButton = useRef<HTMLButtonElement | null>(null);
  const successHeading = useRef<HTMLHeadingElement | null>(null);

  // Synchronous guards: state updates are async, so a fast double-click or
  // a held Enter key could otherwise slip a second request through.
  const inFlight = useRef(false);
  const attempts = useRef(0);
  const pendingFocus = useRef<{ target: FocusTarget; scroll: boolean } | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  // Early capture: the current draft id, and a counter so a slow save can't
  // overwrite the result of a newer one.
  const draftId = useRef<string | null>(null);
  const draftSeq = useRef(0);

  // Page view for the primary metric's denominator. The timeout + cleanup
  // means React Strict Mode's double effect in development logs it once.
  useEffect(() => {
    setAnalyticsVariant(variant);
    const timer =
      placement === "landing"
        ? window.setTimeout(() => track("landing_page_viewed", { landing_variant: variant }), 0)
        : undefined;
    return () => {
      window.clearTimeout(timer);
      setAnalyticsVariant(null);
    };
  }, [placement, variant]);

  useEffect(() => () => abortRef.current?.abort(), []);

  // Resume: a visitor who chose an age earlier in this tab session comes
  // back to the ZIP question with that age kept. No focus move, so nothing
  // jumps or pops a keyboard on load.
  useEffect(() => {
    const saved = readResume();
    if (!saved) return;
    draftId.current = saved.draftId;
    setLastDraft({ status: "restored", payload: null, draftId: saved.draftId });
    dispatch({ type: "restored", age: saved.age });
  }, []);

  /** Early capture of the age answer. Fire and forget: never blocks the form. */
  const captureDraft = useCallback(
    (age: AgeRangeId) => {
      const seq = ++draftSeq.current;
      const payload: ComparisonDraft = {
        age_range: age,
        attribution: getClientAttribution(),
        session_id: getSessionId(),
        landing_variant: variant,
        ...(draftId.current ? { draft_id: draftId.current } : {}),
      };
      writeResume({ age, draftId: draftId.current });
      setLastDraft({ status: "saving", payload, draftId: draftId.current });
      void saveDraft(payload).then((id) => {
        if (id) draftId.current ??= id;
        if (seq !== draftSeq.current) return; // A newer answer has its own save.
        if (id) writeResume({ age, draftId: id });
        setLastDraft({ status: id ? "saved" : "failed", payload, draftId: id ?? draftId.current });
      });
    },
    [variant],
  );

  /** Returns false when the target isn't rendered yet. */
  const moveFocus = useCallback((target: FocusTarget, scroll: boolean): boolean => {
    const element =
      target === "zip"
        ? zipInput.current
        : target === "submit"
          ? submitButton.current
          : target === "success"
            ? successHeading.current
            : (ageGroup.current?.querySelector<HTMLElement>('[aria-pressed="true"]') ??
              ageGroup.current?.querySelector<HTMLElement>("button"));

    if (!element) return false;
    if (scroll && card.current) {
      card.current.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
      element.focus({ preventScroll: true });
    } else {
      element.focus();
    }
    return true;
  }, []);

  // Actions queue a focus target; it's applied after the render that puts
  // the new step (input, success heading, ...) into the DOM. Every dispatch
  // produces a new state object, so this runs after each of them. A request
  // whose target isn't in the DOM yet stays queued for the next render.
  useEffect(() => {
    const request = pendingFocus.current;
    if (!request) return;
    if (moveFocus(request.target, request.scroll)) pendingFocus.current = null;
  });

  const requestFocus = (target: FocusTarget, scroll = false) => {
    pendingFocus.current = { target, scroll };
  };

  const selectAge = useCallback(
    (age: AgeRangeId, options: { source: AgeSelectSource; scroll?: boolean }) => {
      if (inFlight.current) return;
      track("age_selected", { step: 1, is_change: state.age !== null, source: options.source });
      requestFocus("zip", options.scroll ?? false);
      dispatch({ type: "age_selected", age });
      captureDraft(age);
    },
    [state.age, captureDraft],
  );

  const editAge = useCallback(() => {
    if (inFlight.current) return;
    requestFocus("age");
    dispatch({ type: "edit_age" });
  }, []);

  const setZip = useCallback((zip: string) => dispatch({ type: "zip_changed", zip }), []);

  const submit = useCallback(async () => {
    if (inFlight.current) return;
    if (!state.age) {
      requestFocus("age");
      dispatch({ type: "edit_age" });
      return;
    }

    const zip = validateZip(state.zip);
    if (!zip.ok) {
      track("zip_validation_failed", { reason: zip.reason });
      requestFocus("zip");
      dispatch({ type: "zip_invalid", message: zip.message });
      return;
    }

    inFlight.current = true;
    attempts.current += 1;
    const payload: ComparisonRequest = {
      age_range: state.age,
      zip: zip.zip,
      attribution: getClientAttribution(),
      session_id: getSessionId(),
      landing_variant: variant,
      attempt: attempts.current,
      ...(draftId.current ? { draft_id: draftId.current } : {}),
    };
    dispatch({ type: "submit_started", payload });

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const comparisonId = await startComparison(payload, {
        simulateFailure: shouldSimulateFailure(),
        signal: controller.signal,
      });
      // The one place comparison_started fires: after the API confirms.
      track("comparison_started", { attempt: payload.attempt, comparison_id: comparisonId });
      clearResume(); // Done: a later visit starts fresh.
      requestFocus("success");
      dispatch({ type: "submit_succeeded", comparisonId });
    } catch (error) {
      if (controller.signal.aborted) return; // Unmounted mid-request.
      const code = error instanceof ComparisonRequestError ? error.code : "unknown";
      track("comparison_request_failed", { attempt: payload.attempt, error_code: code });
      requestFocus("submit");
      dispatch({ type: "submit_failed" });
    } finally {
      inFlight.current = false;
    }
  }, [state.age, state.zip, variant]);

  const reset = useCallback(() => {
    attempts.current = 0;
    draftId.current = null;
    clearResume();
    setLastDraft(null);
    requestFocus("age");
    dispatch({ type: "reset" });
  }, []);

  const focusForm = useCallback(() => {
    // Nothing changes step here, so the target is already in the DOM.
    const target: FocusTarget = state.status === "success" ? "success" : state.step === "zip" ? "zip" : "age";
    moveFocus(target, true);
  }, [moveFocus, state.status, state.step]);

  const value = useMemo<ComparisonContextValue>(
    () => ({
      state,
      placement,
      selectAge,
      editAge,
      setZip,
      submit,
      reset,
      focusForm,
      cardRef: card,
      ageGroupRef: ageGroup,
      zipInputRef: zipInput,
      submitButtonRef: submitButton,
      successHeadingRef: successHeading,
    }),
    [state, placement, selectAge, editAge, setZip, submit, reset, focusForm],
  );

  return <ComparisonContext.Provider value={value}>{children}</ComparisonContext.Provider>;
}
