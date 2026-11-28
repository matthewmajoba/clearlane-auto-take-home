import Link from "next/link";
import { ARTICLE_PATH } from "@/content/articles";
import { CompareLink } from "@/components/ui/CompareLink";
import { Wordmark } from "@/components/ui/Wordmark";
import styles from "./SiteFooter.module.css";

/** Shared footer with the required "not an insurer" disclosure. */
export function SiteFooter({ compact = false }: { compact?: boolean }) {
  return (
    <footer className={`on-dark ${styles.footer} ${compact ? styles.compact : ""}`}>
      <div className="container">
        {!compact && (
          <div className={styles.top}>
            <div className={styles.brand}>
              <Wordmark tone="light" />
              <p>A clearer road to your next policy.</p>
            </div>
            <nav aria-label="Footer">
              <ul className={styles.links}>
                <li>
                  <Link href="/home">Home</Link>
                </li>
                <li>
                  <Link href="/home#coverage">Coverage explorer</Link>
                </li>
                <li>
                  <Link href={ARTICLE_PATH}>What affects your rate?</Link>
                </li>
                <li>
                  <CompareLink>Compare by age</CompareLink>
                </li>
              </ul>
            </nav>
          </div>
        )}

        <div className={styles.disclosure}>
          <h2 className={styles.disclosureTitle}>About ClearLane Auto</h2>
          <p>
            ClearLane Auto is a comparison and referral service, not an insurance company. Insurers set coverage,
            prices and eligibility, and ClearLane may be paid when you connect with one. Guides are general
            information, not advice.
          </p>
        </div>

        <p className={styles.legal}>
          © 2026 ClearLane Auto. A fictional brand built for a design and engineering exercise.
        </p>
      </div>
    </footer>
  );
}
