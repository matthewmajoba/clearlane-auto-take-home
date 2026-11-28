import Link from "next/link";
import type { ResourceEntry } from "@/content/articles";
import { ArrowRightIcon, CalendarIcon, ColumnsIcon, ShieldIcon, SlidersIcon } from "./Icons";

const THUMBS = {
  rates: SlidersIcon,
  coverage: ShieldIcon,
  timing: CalendarIcon,
  explorer: ColumnsIcon,
} as const;
import styles from "./ResourceCard.module.css";

/**
 * Editorial card. Linked cards make the whole surface clickable through the
 * title link (one tab stop, one accessible name). Cards without a page are
 * clearly labelled previews and are not links.
 */
export function ResourceCard({ entry, headingLevel = 3 }: { entry: ResourceEntry; headingLevel?: 2 | 3 }) {
  const Heading = `h${headingLevel}` as const;
  const isPreview = !entry.href;
  const Thumb = THUMBS[entry.thumb];

  return (
    <article className={styles.card} data-preview={isPreview || undefined}>
      <div className={styles.thumb} data-thumb={entry.thumb} aria-hidden="true">
        <span className={styles.thumbIcon}>
          <Thumb size={28} />
        </span>
      </div>
      <div className={styles.content}>
      <div className={styles.tags}>
        <span className="tag">{entry.tag}</span>
      </div>
      <Heading className={styles.title}>
        {entry.href ? (
          <Link href={entry.href} className={styles.link}>
            {entry.title}
          </Link>
        ) : (
          entry.title
        )}
      </Heading>
      <p className={styles.excerpt}>{entry.excerpt}</p>
      {entry.href ? (
        <p className={styles.footer}>
          <span>{entry.meta}</span>
          <span className={styles.cue} aria-hidden="true">
            Read <ArrowRightIcon size={18} />
          </span>
        </p>
      ) : (
        // A preview: labelled quietly where a live card shows its read link.
        <p className={styles.footer}>
          <span className={styles.soon}>Coming soon</span>
        </p>
      )}
      </div>
    </article>
  );
}
