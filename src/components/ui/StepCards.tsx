import type { ComponentType } from "react";
import styles from "./StepCards.module.css";

export type Step = { title: string; body: string; Art: ComponentType };

/**
 * Numbered steps, each with a small line illustration. Shared by the
 * homepage ("How it works") and the campaign page ("What happens next").
 */
export function StepCards({ steps }: { steps: Step[] }) {
  return (
    <ol className={styles.list}>
      {steps.map(({ title, body, Art }, index) => (
        <li key={title} className={styles.card}>
          <span className={styles.badge} aria-hidden="true">
            {index + 1}
          </span>
          <span className={styles.art}>
            <Art />
          </span>
          <h3 className={styles.title}>
            <span className="sr-only">Step {index + 1}: </span>
            {title}
          </h3>
          <p className={styles.body}>{body}</p>
        </li>
      ))}
    </ol>
  );
}
