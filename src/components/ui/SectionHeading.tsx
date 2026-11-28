import type { ReactNode } from "react";
import styles from "./SectionHeading.module.css";

/**
 * Eyebrow, title and optional lede for a page section. One component so
 * every section on every page shares the same rhythm.
 */
export function SectionHeading({
  id,
  eyebrow,
  title,
  lede,
}: {
  /** The h2's id, for the section's aria-labelledby. */
  id: string;
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
}) {
  return (
    <div className={styles.head}>
      <span className="eyebrow">{eyebrow}</span>
      <h2 id={id} className={styles.title}>
        {title}
      </h2>
      {lede && <p className={styles.lede}>{lede}</p>}
    </div>
  );
}
