"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { COVERAGE_EXAMPLES } from "@/content/coverage";
import { CheckCircleIcon, CheckIcon, MinusCircleIcon } from "@/components/ui/Icons";
import { CompareLink } from "@/components/ui/CompareLink";
import styles from "./CoverageExplorer.module.css";

/**
 * Three selectable coverage examples with an adjacent explanation, built on
 * the WAI-ARIA tabs pattern: one tab stop for the list, arrow keys (and
 * Home/End) move between examples, and selection follows focus.
 */
export function CoverageExplorer() {
  const [selectedIndex, setSelectedIndex] = useState(1);
  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const selected = COVERAGE_EXAMPLES[selectedIndex];

  const select = (index: number) => {
    const count = COVERAGE_EXAMPLES.length;
    const next = (index + count) % count;
    setSelectedIndex(next);
    tabRefs.current[next]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const keyMap: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowDown: index + 1,
      ArrowLeft: index - 1,
      ArrowUp: index - 1,
      Home: 0,
      End: COVERAGE_EXAMPLES.length - 1,
    };
    if (event.key in keyMap) {
      event.preventDefault();
      select(keyMap[event.key]);
    }
  };

  return (
    <div className={styles.explorer}>
      <div role="tablist" aria-label="Coverage examples" aria-orientation="vertical" className={styles.tabs}>
        {COVERAGE_EXAMPLES.map((example, index) => {
          const isSelected = index === selectedIndex;
          return (
            <button
              key={example.id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              id={`${baseId}-tab-${example.id}`}
              role="tab"
              type="button"
              aria-selected={isSelected}
              aria-controls={`${baseId}-panel`}
              tabIndex={isSelected ? 0 : -1}
              className={styles.tab}
              onClick={() => setSelectedIndex(index)}
              onKeyDown={(event) => onKeyDown(event, index)}
            >
              <span className={styles.tabMarker} aria-hidden="true">
                {isSelected && <CheckIcon size={16} />}
              </span>
              <span className={styles.tabText}>
                <span className={styles.tabName}>{example.name}</span>
                <span className={styles.tabTagline}>{example.tagline}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${selected.id}`}
        tabIndex={0}
        className={styles.panel}
      >
        <span className="tag tag-amber">Example only, not a policy or quote</span>
        <h3 className={styles.panelTitle}>{selected.name}</h3>
        <p className={styles.summary}>{selected.summary}</p>

        <ul className={styles.list} aria-label="What it covers and doesn't">
          {selected.includes.map((item) => (
            <li key={item}>
              <CheckCircleIcon className={styles.yes} />
              <span>
                <span className="sr-only">Covered: </span>
                {item}
              </span>
            </li>
          ))}
          {selected.excludes.map((item) => (
            <li key={item} className={styles.excluded}>
              <MinusCircleIcon className={styles.no} />
              <span>
                <span className="sr-only">Not covered: </span>
                {item}
              </span>
            </li>
          ))}
        </ul>

        <p className={styles.fit}>
          <strong>Good fit for:</strong> {selected.goodFit}
        </p>

        <CompareLink className={`btn btn-primary ${styles.cta}`}>Compare my options</CompareLink>
      </div>
    </div>
  );
}
