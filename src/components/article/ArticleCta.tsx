import { CompareLink } from "@/components/ui/CompareLink";
import { ArrowRightIcon, PinIcon } from "@/components/ui/Icons";
import styles from "./ArticleCta.module.css";

/**
 * Comparison CTA used inside the article body and in the sidebar. Copy is
 * tied to what the reader just learned (age and location), so the click
 * feels like the next step rather than an interruption.
 */
export function ArticleCta({
  variant = "inline",
  title,
  body,
}: {
  variant?: "inline" | "sidebar";
  title: string;
  body: string;
}) {
  return (
    <div className={`${styles.cta} ${styles[variant]}`}>
      <span className={styles.icon} aria-hidden="true">
        <PinIcon size={22} />
      </span>
      <div className={styles.copy}>
        <p className={styles.title}>{title}</p>
        <p className={styles.body}>{body}</p>
      </div>
      <CompareLink className={`btn btn-primary ${styles.button}`}>
        Compare my options <ArrowRightIcon />
      </CompareLink>
    </div>
  );
}
