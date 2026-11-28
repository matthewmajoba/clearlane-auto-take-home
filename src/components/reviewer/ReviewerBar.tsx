"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { CompareLink } from "@/components/ui/CompareLink";
import { CloseIcon } from "@/components/ui/Icons";
import { DEBUG_TOGGLE_EVENT, DebugPanel } from "@/components/compare/DebugPanel";
import { startDemo, useDemo } from "./demoStore";
import styles from "./ReviewerBar.module.css";

// The demo is a separate chunk: visitors who never start it never download it.
const GuidedDemo = dynamic(() => import("./GuidedDemo").then((m) => m.GuidedDemo), { ssr: false });

const HIDDEN_KEY = "cl_reviewer_hidden";

const hiddenListeners = new Set<() => void>();
function readHidden() {
  try {
    return window.sessionStorage.getItem(HIDDEN_KEY) === "1";
  } catch {
    return false;
  }
}
function setHidden(value: boolean) {
  try {
    if (value) window.sessionStorage.setItem(HIDDEN_KEY, "1");
    else window.sessionStorage.removeItem(HIDDEN_KEY);
  } catch {
    // Hiding is a convenience; if storage is blocked it lasts for this page only.
  }
  hiddenOverride = value;
  hiddenListeners.forEach((listener) => listener());
}
let hiddenOverride: boolean | null = null;

/**
 * Tools for reviewers of this take-home, kept visibly apart from the
 * customer-facing design: switch between the campaign page and the
 * homepage, open the debug panel (any page) and start the guided demo.
 *
 * Turn it off for real traffic with NEXT_PUBLIC_REVIEWER_TOOLS=off.
 */
export function ReviewerBar() {
  const pathname = usePathname();
  const demo = useDemo();
  const hidden = useSyncExternalStore(
    (listener) => {
      hiddenListeners.add(listener);
      return () => hiddenListeners.delete(listener);
    },
    () => hiddenOverride ?? readHidden(),
    () => false,
  );

  // ?demo=1 in a shared link starts the tour.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("demo") === "1" && !demo.active) startDemo();
    if (params.get("reviewer") === "1") setHidden(false);
  }, [demo.active]);

  if (hidden && !demo.active) return null;

  return (
    <>
      <aside className={styles.bar} aria-label="Reviewer tools" data-reviewer-bar="">
        <div className={styles.inner}>
          <p className={styles.label}>
            <span className={styles.badge}>Reviewer tools</span>
          </p>

          <div className={styles.controls}>
            <nav aria-label="Reviewer page switch">
              <ul className={styles.segments}>
                <li>
                  {/* Keeps the campaign params, like every link into the flow. */}
                  <CompareLink
                    className={styles.segment}
                    aria-current={pathname === "/compare" ? "page" : undefined}
                  >
                    <span className={styles.wide}>Campaign page</span>
                    <span className={styles.narrow}>Campaign</span>
                  </CompareLink>
                </li>
                <li>
                  <Link href="/home" className={styles.segment} aria-current={pathname === "/home" ? "page" : undefined}>
                    <span className={styles.wide}>Homepage</span>
                    <span className={styles.narrow}>Home</span>
                  </Link>
                </li>
              </ul>
            </nav>

            <button
                type="button"
                className={styles.debugButton}
                onClick={() => window.dispatchEvent(new Event(DEBUG_TOGGLE_EVENT))}
              >
                Debug
              </button>

            <button type="button" className={styles.demoButton} onClick={startDemo}>
              {demo.active ? (
                "Restart demo"
              ) : (
                <>
                  <span className={styles.wide}>Start guided demo</span>
                  <span className={styles.narrow}>Guided demo</span>
                </>
              )}
            </button>
          </div>

          <button type="button" className={styles.close} onClick={() => setHidden(true)}>
            <CloseIcon size={16} />
            <span className="sr-only">Hide reviewer tools</span>
          </button>
        </div>
      </aside>
      <DebugPanel />
      {demo.active && <GuidedDemo />}
    </>
  );
}
