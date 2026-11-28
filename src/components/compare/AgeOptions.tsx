"use client";

import type { Ref } from "react";
import { AGE_RANGES, type AgeRangeId } from "@/lib/ageRanges";
import { CheckIcon } from "@/components/ui/Icons";
import styles from "./AgeOptions.module.css";

/**
 * Age range buttons. These are buttons rather than radios on purpose:
 * choosing one moves straight to the next step, and with radios the arrow
 * keys would change the answer (and advance) while a keyboard user is still
 * browsing the list. aria-pressed shows the retained answer when someone
 * comes back to change it.
 */
export function AgeOptions({
  selected,
  onSelect,
  groupRef,
  labelledBy,
  tone = "light",
  disabled = false,
}: {
  selected: AgeRangeId | null;
  onSelect: (id: AgeRangeId) => void;
  groupRef?: Ref<HTMLDivElement>;
  labelledBy: string;
  tone?: "light" | "dark";
  disabled?: boolean;
}) {
  return (
    <div ref={groupRef} role="group" aria-labelledby={labelledBy} className={`${styles.grid} ${styles[tone]}`}>
      {AGE_RANGES.map((range) => {
        const isSelected = selected === range.id;
        return (
          <button
            key={range.id}
            type="button"
            className={styles.option}
            aria-pressed={isSelected}
            disabled={disabled}
            onClick={() => onSelect(range.id)}
          >
            <span className={styles.label} aria-hidden="true">
              {range.label}
            </span>
            <span className="sr-only">{range.spoken}</span>
            <span className={styles.check} aria-hidden="true">
              <CheckIcon size={16} />
            </span>
          </button>
        );
      })}
    </div>
  );
}
