"use client";

import { useId } from "react";
import { getAgeRange } from "@/lib/ageRanges";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { AgeOptions } from "./AgeOptions";
import { useComparison } from "./ComparisonProvider";
import styles from "./ClosingPicker.module.css";

/**
 * Closing CTA content for the campaign page. Readers who reach the bottom
 * can answer the first question right here; the choice goes into the same
 * form state and takes them up to the ZIP step.
 */
export function ClosingPicker() {
  const { state, selectAge, focusForm } = useComparison();
  const labelId = useId();

  if (state.status === "success") {
    return (
      <button type="button" className="btn btn-secondary btn-lg" onClick={focusForm}>
        View your comparison summary
      </button>
    );
  }

  if (state.age) {
    return (
      <div className={styles.resume}>
        <p>
          You chose <strong>{getAgeRange(state.age).label}</strong>. One more question to go.
        </p>
        <button type="button" className="btn btn-primary btn-lg" onClick={focusForm}>
          Add your ZIP code <ArrowRightIcon />
        </button>
      </div>
    );
  }

  return (
    <div className={styles.picker}>
      <p id={labelId} className={styles.label}>
        What&apos;s your age range?
      </p>
      <AgeOptions
        selected={null}
        onSelect={(age) => selectAge(age, { source: "closing_cta", scroll: true })}
        labelledBy={labelId}
        tone="dark"
      />
    </div>
  );
}
