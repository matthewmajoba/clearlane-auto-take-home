"use client";

import { useComparison } from "@/components/compare/ComparisonProvider";
import { getAgeRange } from "@/lib/ageRanges";
import { validateZip } from "@/lib/zip";
import { ArrowRightIcon, CheckIcon } from "@/components/ui/Icons";
import styles from "./OptionsPreview.module.css";

/**
 * Shows the payoff before asking for it: what the comparison looks like,
 * with prices held back (blurred) until the visitor adds their details.
 * Clearly labelled as an example; no real or implied prices are shown.
 */
const OPTIONS = [
  { name: "Liability only", note: "Covers others if you're at fault" },
  { name: "Liability + collision", note: "Adds repairs to your own car" },
  { name: "Full coverage", note: "Adds theft, weather and animals" },
];

export function OptionsPreview() {
  const { state, focusForm } = useComparison();
  // Once the visitor has answered, the preview reflects their answers.
  const age = state.age ? getAgeRange(state.age).label : "Your age";
  const zip = validateZip(state.zip);
  return (
    <section className={styles.section} aria-labelledby="preview-title">
      <div className={`container ${styles.inner}`}>
        <div className={styles.copy}>
          <span className="eyebrow">Your comparison</span>
          <h2 id="preview-title" className={styles.title}>
            See your options side by side
          </h2>
          <p className={styles.lede}>Each one explained in plain words, so you can pick what fits, not just the cheapest.</p>
          <button type="button" className={`btn btn-primary btn-lg ${styles.cta}`} onClick={focusForm}>
            Compare my options <ArrowRightIcon />
          </button>
        </div>

        <figure className={styles.mock}>
          <div className={styles.mockHead} aria-hidden="true">
            <strong>Your options</strong>
            <span className={styles.chips}>
              <span className={styles.chip}>{age}</span>
              <span className={styles.chip}>{zip.ok ? zip.zip : "Your ZIP"}</span>
            </span>
          </div>
          <ul className={styles.rows} aria-label="Example comparison">
            {OPTIONS.map((option) => (
              <li key={option.name} className={styles.row}>
                <span className={styles.check} aria-hidden="true">
                  <CheckIcon size={16} />
                </span>
                <span className={styles.rowText}>
                  <strong>{option.name}</strong>
                  <span>{option.note}</span>
                </span>
                <span className={styles.price} aria-hidden="true">
                  $00/mo
                </span>
              </li>
            ))}
          </ul>
          <figcaption className={styles.caption}>Example layout. Your options and prices depend on you.</figcaption>
        </figure>
      </div>
    </section>
  );
}
