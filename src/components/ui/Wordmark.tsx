import Link from "next/link";
import styles from "./Wordmark.module.css";

/** Road-to-sunrise mark + "ClearLane Auto". Links home unless `asLink` is false. */
export function Wordmark({ asLink = true, tone = "dark" }: { asLink?: boolean; tone?: "dark" | "light" }) {
  const content = (
    <>
      {/* A clear road sweeping toward a sun rising on the horizon: "a clearer
          road to your next policy". Corners are rounded by CSS clip-path, so
          the mark needs no SVG ids and can appear twice on a page. */}
      <svg className={styles.mark} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
        <rect width="48" height="48" fill="var(--teal-700)" />
        <path d="M19.7 25.5a8.6 8.6 0 0 1 17.2 0Z" fill="var(--amber-400)" />
        <rect y="25.5" width="48" height="22.5" fill="var(--teal-800)" />
        <path d="M0 50C10 40.5 20.5 32.5 27.1 25.5h2.4C31.4 33 36.8 41 48 50Z" fill="#fff" />
        <path
          d="M20.54 48.5h6.69l-.91-7h-4.41ZM23.12 37.6h3.25l.49-4.5h-2.03ZM25.88 30.6h1.42l.52-2.4h-.89Z"
          fill="var(--teal-800)"
        />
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
