import type { ReactNode } from "react";
import styles from "./CtaBand.module.css";

/**
 * Closing call-to-action used at the bottom of every page. The action slot
 * is a CompareLink on the homepage and article, and the in-page age picker on
 * the campaign page.
 */
export function CtaBand({
  id,
  eyebrow,
  title,
  body,
  children,
  note,
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  body?: ReactNode;
  children: ReactNode;
  note?: ReactNode;
}) {
  const headingId = `${id ?? "cta"}-title`;
  return (
    <section id={id} aria-labelledby={headingId} className={styles.wrap}>
      <div className="container">
        <div className={`on-dark ${styles.band}`}>
          <div className={styles.copy}>
            {eyebrow && <span className="eyebrow">{eyebrow}</span>}
            <h2 id={headingId}>{title}</h2>
            {body && <p className="lede">{body}</p>}
          </div>
          <div className={styles.action}>
            {children}
            {note && <p className={styles.note}>{note}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
