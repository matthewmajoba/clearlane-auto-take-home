import Link from "next/link";
import type { ResourceEntry } from "@/content/articles";
import { ArrowRightIcon, CalendarIcon, ColumnsIcon, ShieldIcon, SlidersIcon } from "./Icons";
import styles from "./ResourceCard.module.css";

const ICONS = {
  rates: SlidersIcon,
  coverage: ShieldIcon,
  timing: CalendarIcon,
  explorer: ColumnsIcon,
} as const;

/**
 * Editorial card: a tinted panel with the topic's icon beside the title, a
 * large faint copy of the icon as a watermark, and the read time. Linked
 * cards are clickable everywhere through the title link (one tab stop, one
 * accessible name); cards without a page are not links.
 */
export function ResourceCard({ entry, headingLevel = 3 }: { entry: ResourceEntry; headingLevel?: 2 | 3 }) {
  const Heading = `h${headingLevel}` as const;
  const Icon = ICONS[entry.thumb];
  const linked = Boolean(entry.href);

  return (
    <article className={styles.card} data-thumb={entry.thumb} data-linked={linked || undefined}>
      <span className={styles.watermark} aria-hidden="true">
        <Icon size={104} />
      </span>
      <div className={styles.head}>
        <span className={styles.badge} aria-hidden="true">
          <Icon size={22} />
        </span>
        <Heading className={styles.title}>
          {entry.href ? (
            <Link href={entry.href} className={styles.link}>
              {entry.title}
            </Link>
          ) : (
            entry.title
          )}
        </Heading>
      </div>
      {linked && (
        <span className={styles.arrow} aria-hidden="true">
          <ArrowRightIcon size={20} />
        </span>
      )}
      <p className={styles.excerpt}>{entry.excerpt}</p>
      {(entry.meta || !linked) && (
        <p className={styles.meta}>
          {entry.meta}
          {/* No page yet: say so quietly, so it doesn't read as a broken link. */}
          {!linked && <>{entry.meta && " · "}Preview</>}
        </p>
      )}
    </article>
  );
}
