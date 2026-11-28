"use client";

import { useEffect, useId, useRef, useState } from "react";
import { clearEvents, useAnalyticsEvents } from "@/lib/client/analytics";
import { useAttribution } from "@/lib/client/attributionStore";
import { useLastDraft, type DraftStatus } from "@/lib/client/draftStore";
import { setMockScenario, useMockScenario, type MockScenario } from "@/lib/client/mockScenario";
import { CloseIcon } from "@/components/ui/Icons";
import { useLastRequest } from "@/lib/client/comparisonApi";
import styles from "./DebugPanel.module.css";

const DRAFT_STATUS: Record<DraftStatus, string> = {
  saving: "Saving in the background…",
  saved: "Saved",
  failed: "Couldn't save (the visitor wasn't affected)",
  restored: "Restored from earlier in this session",
};

const SCENARIOS: { value: MockScenario; label: string }[] = [
  { value: "success", label: "Succeed" },
  { value: "fail-once", label: "Fail once, then succeed" },
  { value: "fail-always", label: "Always fail" },
];

/** Fired by the "Debug" button in the reviewer bar. */
export const DEBUG_TOGGLE_EVENT = "clearlane:toggle-debug";

/**
 * Reviewer tool, not part of the visitor-facing design: shows the mock
 * analytics events as they fire, the attribution captured on entry, the last
 * request payload, and lets you force the mock API to fail. Opened from the
 * reviewer bar, so nothing floats over the page for visitors.
 */
export function DebugPanel() {
  const [open, setOpen] = useState(false);
  const events = useAnalyticsEvents();
  const attribution = useAttribution();
  const scenario = useMockScenario();
  const draft = useLastDraft();
  const lastRequest = useLastRequest();
  const panelId = useId();
  // Where focus was when the panel opened (the bar's Debug button), so
  // closing it puts focus back.
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onToggle = () => {
      setOpen((value) => {
        if (!value) returnFocus.current = document.activeElement as HTMLElement | null;
        return !value;
      });
    };
    window.addEventListener(DEBUG_TOGGLE_EVENT, onToggle);
    return () => window.removeEventListener(DEBUG_TOGGLE_EVENT, onToggle);
  }, []);

  const close = () => {
    setOpen(false);
    returnFocus.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        returnFocus.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className={styles.root} data-debug-panel="">
      <section id={panelId} className={styles.panel} hidden={!open} aria-label="Debug panel">
        <header className={styles.head}>
          <h2>Debug panel</h2>
          <button type="button" className={styles.close} onClick={close}>
            <CloseIcon size={18} />
            <span className="sr-only">Close debug panel</span>
          </button>
        </header>

        <div className={styles.block}>
          <h3>Mock API response</h3>
          <label className={styles.selectLabel}>
            Next submission
            <select value={scenario} onChange={(event) => setMockScenario(event.target.value as MockScenario)}>
              {SCENARIOS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <p className={styles.muted}>
            Also available as <code>?mock_error=once</code> or <code>?mock_error=always</code>.
          </p>
        </div>

        <div className={styles.block}>
          <h3>Attribution captured on entry</h3>
          <pre>{JSON.stringify(attribution, null, 2)}</pre>
        </div>

        <div className={styles.block}>
          <h3>Early capture (saved when an age is chosen)</h3>
          {draft ? (
            <>
              <p className={styles.muted}>{DRAFT_STATUS[draft.status]}</p>
              <pre>{JSON.stringify({ draft_id: draft.draftId, ...(draft.payload ?? {}) }, null, 2)}</pre>
            </>
          ) : (
            <p className={styles.muted}>No age chosen yet</p>
          )}
        </div>

        <div className={styles.block}>
          <h3>Last request payload</h3>
          <pre>{lastRequest ? JSON.stringify(lastRequest, null, 2) : "No submission yet"}</pre>
        </div>

        <div className={styles.block}>
          <div className={styles.row}>
            <h3>Analytics events ({events.length})</h3>
            <button type="button" className={styles.clear} onClick={clearEvents}>
              Clear
            </button>
          </div>
          {events.length === 0 ? (
            <p className={styles.muted}>No events yet.</p>
          ) : (
            <ol className={styles.events} reversed>
              {[...events].reverse().map((event, index) => (
                <li key={events.length - index}>
                  <p>
                    <strong>{event.event}</strong>{" "}
                    <span className={styles.muted}>{new Date(event.timestamp).toLocaleTimeString()}</span>
                  </p>
                  <pre>{JSON.stringify({ properties: event.properties, attribution: event.attribution }, null, 2)}</pre>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>
    </div>
  );
}
