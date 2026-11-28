import Link from "next/link";
import styles from "./Wordmark.module.css";

/** Lane mark + "ClearLane Auto". Links home unless `asLink` is false. */
export function Wordmark({ asLink = true, tone = "dark" }: { asLink?: boolean; tone?: "dark" | "light" }) {
  const content = (
    <>
      <svg className={styles.mark} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
        <rect width="40" height="40" rx="11" fill="var(--teal-700)" />
        <path
          d="M13.5 33 18.5 7h3l5 26"
          fill="none"
          stroke="#fff"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M20 28.5v-3.5M20 20v-3M20 12.2v-1.7" stroke="var(--amber-400)" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      <span className={styles.text}>
        ClearLane<span className={styles.suffix}> Auto</span>
      </span>
    </>
  );

  const className = `${styles.wordmark} ${tone === "light" ? styles.light : ""}`;

  if (!asLink) return <span className={className}>{content}</span>;
  return (
    <Link href="/home" className={className} aria-label="ClearLane Auto home">
      {content}
    </Link>
  );
}
